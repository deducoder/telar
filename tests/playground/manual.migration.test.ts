import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as helpers from '../../testing/index.js';
import { breaks, publicApi, tagged, worktree } from '../guard/api';
import { all, drawn, textOf } from './server-drawn';
import { changesBetween, parseChangelog } from './manual/changelog';
import { installCommand } from './manual/install';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** A changelog with one item of each version in each list, named after its version. */
const written = (...titles: string[]) =>
	parseChangelog(
		'# Changelog\n' +
			titles.map((title) => `\n## ${title}\n\n### Added\n\n- ${title} added.\n\n### Changed\n\n- ${title} changed.\n\n### Breaking\n\n- Nada.\n\n### Deprecated\n\n- Nada.\n`).join('')
	).versions;

const items = (versions: ReturnType<typeof written>) => changesBetween(versions, '0.7.0', '0.9.0').map((list) => [list.title, ...list.items.map((one) => one.text)]);

describe('what changes between two versions', () => {
	const span = [
		['Added', 'v0.8.0 added.', 'Unreleased added.'],
		['Changed', 'v0.8.0 changed.', 'Unreleased changed.'],
		['Breaking', 'Nada.'],
		['Deprecated', 'Nada.']
	];

	it('is each list of every version after the first up to the last, from the oldest, with what is not released while the last one is not', () => {
		expect(items(written('Unreleased', 'v0.8.0', 'v0.7.0', 'v0.6.1'))).toEqual(span);
	});

	it('stops at the last version once it is released, whatever comes after it', () => {
		const released = items(written('Unreleased', 'v0.10.0', 'v0.9.0', 'v0.8.0', 'v0.7.0'));
		expect(released[0]).toEqual(['Added', 'v0.8.0 added.', 'v0.9.0 added.']);
		expect(items(written('Unreleased', 'v0.9.0', 'v0.8.0', 'v0.7.0'))).toEqual(released);
	});
});

describe('what the guide says is gone from v0.7.0 to v0.9.0', () => {
	const tags = (tag: string) => tagged(root, tag).files().length;

	it('names under Breaking everything a product of v0.7.0 can no longer rely on', () => {
		let end = worktree(root);
		try {
			if (tags('v0.9.0')) end = tagged(root, 'v0.9.0');
		} catch {
			// v0.9.0 is not released yet: the guide ends at what is in the repository
		}
		const log = parseChangelog(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'));
		const listed = changesBetween(log.versions, '0.7.0', '0.9.0').find((list) => list.title === 'Breaking')!.items.map((one) => /^`([^`]+)`/.exec(one.text)?.[1]);
		const gone = breaks(publicApi(tagged(root, 'v0.7.0')), publicApi(end)).map((one) => one.name);
		expect(gone.filter((name) => !listed.includes(name))).toEqual([]);
	}, 30000);
});

describe('the page Migration of the manual', () => {
	const page = drawn('migration');

	it('says how to run telar-check before upgrading and what its exit codes mean', () => {
		const section = page.querySelector('[data-check]')!;
		expect(all(section, 'pre').map((one) => one.textContent!.trim())).toEqual([installCommand('0.9.0'), 'npx telar-check src tests']);
		const codes = all(section, '[data-code]').map((one) => [one.dataset.code, textOf(one).trim()]);
		expect(codes.map(([code]) => code)).toEqual(['0', '1', '2']);
		for (const [at, said] of ['no hay nada que cambiar', 'hay usos que cambiar', 'no pudo revisar'].entries()) expect(codes[at][1]).toContain(said);
		expect(textOf(section)).toContain('no cambia ningún archivo');
		// It is read before what changes: it is the first thing to do
		const titles = all(page, 'h2').map((one) => one.textContent);
		expect(titles).toEqual(expect.arrayContaining(['Before upgrading', 'What changes']));
		expect(titles.indexOf('Before upgrading')).toBeLessThan(titles.indexOf('What changes'));
	});

	it('says how to move a test that reads an internal piece to @deducoder/telar/testing, with helpers and methods that exist', () => {
		const section = page.querySelector('[data-moves]')!;
		expect(all(section, '[data-helper]').map((one) => one.dataset.helper).sort()).toEqual(Object.keys(helpers).sort());

		const [before, after] = all(section, 'pre').map((one) => one.textContent!);
		expect(before).toContain('.t-');
		expect(after).toContain("from '@deducoder/telar/testing'");
		expect(after).not.toMatch(/\.t-|waitForTimeout/);
		// Each helper the example imports is one of @deducoder/telar/testing, and each method it calls is one the helper has
		const anything: unknown = new Proxy(() => anything, { get: () => anything });
		const imported = /import \{ ([^}]+) \} from '@deducoder\/telar\/testing'/.exec(after)![1].split(', ');
		for (const name of imported) expect(Object.keys(helpers), name).toContain(name);
		const made = [...after.matchAll(/const (\w+) = (\w+)\(page/g)];
		expect(made.length).toBeGreaterThan(0);
		for (const [, variable, helper] of made) {
			const one = (helpers as unknown as Record<string, (page: unknown, name: string) => object>)[helper](anything, 'x');
			const called = [...after.matchAll(new RegExp(`\\b${variable}\\.(\\w+)\\(`, 'g'))].map((found) => found[1]);
			expect(called.length, variable).toBeGreaterThan(0);
			for (const method of called) expect(Object.keys(one), `${variable}.${method}`).toContain(method);
		}

		// What to do with a piece no helper covers
		const without = textOf(section.querySelector('[data-without]')!);
		for (const said of ['rol y nombre accesible', 'data-testid', 'bórrala', 'pide que Telar la publique', 'sin navegador']) expect(without).toContain(said);
	});
});
