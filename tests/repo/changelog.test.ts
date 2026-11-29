import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { missingVersion } from './changelog';

const root = fileURLToPath(new URL('../../', import.meta.url));
const log = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');

/** Each `## ` section of the changelog: its title and the text under it. */
const sections = log
	.split(/^## /m)
	.slice(1)
	.map((part) => ({ title: part.slice(0, part.indexOf('\n')).trim(), body: part.slice(part.indexOf('\n') + 1) }));

describe('the changelog of Telar', () => {
	it('gives every version the lists Added, Changed, Breaking and Deprecated, in that order, none of them empty', () => {
		for (const { title, body } of sections) {
			const lists = body.split(/^### /m).slice(1);
			expect(lists.map((list) => list.split('\n')[0]), title).toEqual(['Added', 'Changed', 'Breaking', 'Deprecated']);
			for (const list of lists) expect(list, `${title} ${list.split('\n')[0]}`).toMatch(/^- /m);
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
		const incomplete: string[] = [];
		for (const { title, body } of sections) {
			for (const list of body.split(/^### /m).filter((one) => /^(Changed|Breaking)\n/.test(one))) {
				// An item is its line and the indented ones under it
				for (const item of list.split(/^- /m).slice(1)) {
					const [head, ...under] = item.trimEnd().split('\n');
					if (/^Nada( todavía)?\.$/.test(head)) continue;
					const told = under.map((line) => /^ {2}- (Antes|Después|Revisa): \S/.exec(line)?.[1]);
					if (told.join() !== 'Antes,Después,Revisa') incomplete.push(`${title}: ${head}`);
				}
			}
		}
		expect(incomplete).toEqual([]);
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
