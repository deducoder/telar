import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readChangelog } from '../tests/guard/api';
import removed from './removed.json';

const root = fileURLToPath(new URL('../', import.meta.url));

type Entry = { replacedBy?: string; removedIn?: string; retyped?: boolean; changed?: string };

/**
 * What is wrong between the Breaking lists of a changelog and the entries of `check/removed.json`. A name that stays and only changes
 * what it does is marked with the version that changed it (`"unreleased"` until the release): it skips only the Breaking item of that
 * version, and the mark must name one. A name that a later version removes was still there before: its older items were changes.
 */
function mismatches(changelog: string, entries: Record<string, Entry>): string[] {
	const breaking = readChangelog(changelog).flatMap((one) => one.breaking.map((name) => ({ name, version: one.version })));
	const listed = breaking.flatMap(({ name, version }, at) => {
		const entry = entries[name];
		// A prop that only changes its type is still there: telar-check does not list it
		if (entry?.retyped || entry?.changed === version) return [];
		// The newest version goes first
		if (entry?.removedIn && breaking.slice(0, at).some((one) => one.name === name && one.version !== version && (one.version === 'unreleased' || one.version === entry.removedIn))) return [];
		if (!entry?.replacedBy) return [`${name}: no replacedBy`];
		// What is not released yet gets its number at the release
		if (!entry.removedIn || (version !== 'unreleased' && entry.removedIn !== version)) return [`${name}: removedIn is not ${version}`];
		return [];
	});
	const marked = Object.entries(entries)
		.filter(([name, entry]) => entry.changed && !breaking.some((one) => one.name === name && one.version === entry.changed))
		.map(([name, entry]) => `${name}: changed in ${entry.changed}, which does not list it under Breaking`);
	return [...listed, ...marked];
}

describe('check/removed.json', () => {
	it('has every name that the changelog lists under Breaking, with the version and what to use instead', () => {
		const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
		expect(readChangelog(changelog).some((one) => one.breaking.length > 0)).toBe(true);
		expect(mismatches(changelog, removed as Record<string, Entry>)).toEqual([]);
	});

	it('takes a name that only changes what it does as such only in the version that changed it', () => {
		const log = '## Unreleased\n### Breaking\n- `RangeField`: x\n## v0.11.0\n### Breaking\n- `RangeField`: y\n';
		expect(mismatches(log, { RangeField: { changed: 'unreleased' } })).toEqual(['RangeField: no replacedBy']);
		expect(mismatches('## Unreleased\n### Breaking\n- `RangeField`: x\n', { RangeField: { changed: 'unreleased' } })).toEqual([]);
	});

	it('takes an older item of a name that a later version removes as a change, and no other', () => {
		const log = '## Unreleased\n### Breaking\n- `Card.total`: x\n## v0.15.0\n### Breaking\n- `Card.total`: y\n';
		expect(mismatches(log, { 'Card.total': { replacedBy: 'children', removedIn: '0.16.0' } })).toEqual([]);
		expect(mismatches(log.replace('Unreleased', 'v0.16.0'), { 'Card.total': { replacedBy: 'children', removedIn: '0.16.0' } })).toEqual([]);
		// Removed in the older one and listed again: the number is wrong
		expect(mismatches(log.replace('Unreleased', 'v0.17.0'), { 'Card.total': { replacedBy: 'children', removedIn: '0.16.0' } })).toEqual(['Card.total: removedIn is not 0.17.0', 'Card.total: removedIn is not 0.15.0']);
		expect(mismatches(log.slice(log.indexOf('## v0.15.0')), { 'Card.total': { replacedBy: 'children', removedIn: '0.16.0' } })).toEqual(['Card.total: removedIn is not 0.15.0']);
	});

	it('fails on a mark of a change that no Breaking item of its version names', () => {
		// At the release the mark takes the number of the version, as `removedIn` does
		expect(mismatches('## v0.11.0\n### Breaking\n- `RangeField`: x\n', { RangeField: { changed: 'unreleased' } })).toEqual([
			'RangeField: no replacedBy',
			'RangeField: changed in unreleased, which does not list it under Breaking'
		]);
		expect(mismatches('## v0.11.0\n### Breaking\n- `RangeField`: x\n', { RangeField: { changed: '0.11.0' } })).toEqual([]);
	});
});
