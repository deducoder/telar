import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readChangelog } from '../tests/repo/api';
import removed from './removed.json';

const root = fileURLToPath(new URL('../', import.meta.url));

describe('check/removed.json', () => {
	it('has every name that the changelog lists under Breaking, with the version and what to use instead', () => {
		const breaking = readChangelog(readFileSync(join(root, 'CHANGELOG.md'), 'utf8')).flatMap((one) => one.breaking.map((name) => ({ name, version: one.version })));
		expect(breaking.length).toBeGreaterThan(0);
		for (const { name, version } of breaking) {
			const entry = (removed as Record<string, { replacedBy?: string; removedIn?: string; retyped?: boolean }>)[name];
			// A prop that only changes its type is still there: telar-check does not list it
			if (entry?.retyped) continue;
			expect(entry?.replacedBy, name).toBeTruthy();
			// What is not released yet gets its number at the release
			expect(entry.removedIn, name).toBeTruthy();
			if (version !== 'unreleased') expect(entry.removedIn, name).toBe(version);
		}
	});
});
