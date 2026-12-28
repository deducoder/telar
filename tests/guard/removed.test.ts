import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Tree } from './api';
import { goneNames, repository, stillNamed } from './removed';

const root = fileURLToPath(new URL('../../', import.meta.url));
const tree = (files: Record<string, string>): Tree => ({ files: () => Object.keys(files), read: (path) => files[path] });

/** The only files that name what was removed, each with its reason. No folder: a new file that names it is asked for its reason too. */
const MAY_NAME_IT: Record<string, string> = {
	'CHANGELOG.md': 'it tells what each version removed and what to use',
	'check/removed.json': 'the list telar-check reads',
	'check/scan.test.ts': 'it scans products that still use what was removed',
	'tests/guard/changelog-order.ts': 'it says which component an old class belonged to, to sort the CHANGELOG',
	'tests/guard/changelog.test.ts': 'it checks what the CHANGELOG says of each removed name',
	'tests/guard/components-readme.test.ts': 'it checks that a README does not name one',
	'tests/guard/install.test.ts': 'it checks that importing one finds nothing',
	'tests/playground/manual.once.test.ts': 'it checks that a page of the manual does not name one',
	'tests/playground/manual.sheets.test.ts': 'it checks that a page of the manual does not name one'
};

describe('what Telar removed', () => {
	const telar = repository(root);

	it('is not named any more in the repository: no code, test, example, picture or text is left of it', () => {
		expect(stillNamed(telar, Object.keys(MAY_NAME_IT))).toEqual([]);
	});

	it('is named only where there is a reason, and a file that stops naming it leaves the list', () => {
		const naming = new Set(stillNamed(telar).map((one) => one.split(/[: ]/)[0]));
		expect(Object.keys(MAY_NAME_IT).filter((path) => !naming.has(path))).toEqual([]);
	});
});

describe('a name that was removed', () => {
	const removed = {
		Old: { removedIn: '0.16.0' },
		't-old': { removedIn: '0.17.0' },
		't-inside': { removedIn: '0.16.0' },
		'Card.end': { removedIn: '0.16.0' },
		Ancient: { removedIn: '0.15.0' },
		Renamed: {}
	};
	const base = { 'check/removed.json': JSON.stringify(removed), 'styles/pieces.json': JSON.stringify({ 't-inside': 'internal' }) };

	it('counts since v0.16.0 when it means one thing: not a prop, nor a class that Telar still draws inside', () => {
		expect(goneNames(tree(base))).toEqual(['Old', 't-old']);
	});

	it('is told with its file and its line, once per line, and in the name of a file', () => {
		const files = {
			...base,
			'a.svelte': 'uno\n<Old class="t-old" /><Old />',
			'styles/a.css': '.t-old:hover{gap:0}',
			'pictures/Old.dark.390.png': 'Old'
		};
		expect(stillNamed(tree(files), ['check/removed.json'])).toEqual(['a.svelte:2 Old', 'a.svelte:2 t-old', 'styles/a.css:1 t-old', 'pictures/Old.dark.390.png Old']);
	});

	it('is not a longer name that holds it', () => {
		expect(stillNamed(tree({ ...base, 'a.svelte': 'OldTown t-old--big t-older my-t-old Older end' }), ['check/removed.json'])).toEqual([]);
	});
});
