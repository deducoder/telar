import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { breaks, publicApi, tagged, worktree } from './api';
import { changesBetween, parseChangelog } from './playground/manual/changelog';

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
