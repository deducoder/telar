import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { missingVersion } from './api';
import { parseChangelog } from '../playground/manual/changelog';

const root = fileURLToPath(new URL('../../', import.meta.url));
const log = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');

/** The versions of the changelog, read as the manual reads them. */
const { versions: sections } = parseChangelog(log);

describe('the changelog of Telar', () => {
	it('gives every version the lists Added, Changed, Breaking and Deprecated, in that order, none of them empty', () => {
		for (const { title, lists } of sections) {
			expect(lists.map((list) => list.title), title).toEqual(['Added', 'Changed', 'Breaking', 'Deprecated']);
			for (const list of lists) expect(list.items.length, `${title} ${list.title}`).toBeGreaterThan(0);
		}
	});

	it('goes from the newest to the oldest, with v0.8.0 and v0.7.0, and what is not released yet on top', () => {
		const titles = sections.map((one) => one.title);
		expect(titles).toEqual(expect.arrayContaining(['v0.8.0', 'v0.7.0']));
		const versions = titles.filter((one) => one !== 'Unreleased');
		expect(versions).toEqual([...new Set(versions)].sort((a, b) => b.localeCompare(a, 'en', { numeric: true })));
		// Between a release and its first change there is nothing unreleased
		expect(titles.lastIndexOf('Unreleased')).toBeLessThanOrEqual(0);
	});

	it('says of each change and each break how it was, how it is now and what to check in a product', () => {
		const incomplete = sections.flatMap(({ title, lists }) =>
			lists
				.filter((list) => list.title === 'Changed' || list.title === 'Breaking')
				.flatMap((list) => list.items)
				.filter(({ text }) => !/^Nada( todavía)?\.$/.test(text))
				.filter(({ details }) => details.map((detail) => /^(Antes|Después|Revisa): \S/.exec(detail)?.[1]).join() !== 'Antes,Después,Revisa')
				.map(({ text }) => `${title}: ${text}`)
		);
		expect(incomplete).toEqual([]);
	});
});

describe('the removal of the floating button in v0.15.0', () => {
	it('is told under Breaking, with create in the header through actions of TabScreen', () => {
		// At the release `## Unreleased` takes the number of the version
		const release = sections.find((one) => one.title === 'v0.15.0') ?? sections.find((one) => one.title === 'Unreleased')!;
		const item = release.lists.find((list) => list.title === 'Breaking')!.items.find((one) => one.text.startsWith('`Fab`'));
		const told = [item?.text, ...(item?.details ?? [])].join(' ');
		for (const said of ['se quitó', 'cabecera', '`actions`', '`TabScreen`', '`fab`', 'telar/testing']) expect(told, said).toContain(said);
	});
});

describe('the version of package.json', () => {
	const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string };

	it('fails when the changelog has no section for it, and names it', () => {
		expect(missingVersion('## Unreleased\n\n## v0.8.0\n', '0.9.0')).toBe('package.json is at v0.9.0 and CHANGELOG.md has no `## v0.9.0` section');
		expect(missingVersion('## v0.9.0\n', '0.9.0')).toBeUndefined();
	});

	it('has its section in the changelog today', () => {
		expect(missingVersion(log, version)).toBeUndefined();
	});
});
