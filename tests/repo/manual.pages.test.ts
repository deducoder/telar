import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { groups } from './playground/manual/routes';

const root = fileURLToPath(new URL('./playground/manual/pages/', import.meta.url));
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : entry.name.endsWith('.svelte') ? [join(dir, entry.name)] : []));
const pages = files(root).map((file) => {
	const source = readFileSync(file, 'utf8');
	const declared = source.match(/export const page = \{ title: '([^']*)', group: '([^']*)', order: (\d+)(?:, description: '([^']*)')? \};/);
	return { path: relative(root, file).replace(/\.svelte$/, ''), title: declared?.[1], group: declared?.[2], order: declared ? Number(declared[3]) : undefined, description: declared?.[4] };
});

describe('the page files of the manual', () => {
	it('every one exports its page with a title, a group of the menu and an order', () => {
		expect(pages.length).toBeGreaterThan(1);
		for (const one of pages) {
			expect(one.title, `${one.path} has no title`).toBeTruthy();
			expect(groups, `${one.path} has an unknown group`).toContain(one.group);
			expect(one.order, `${one.path} has no order`).toBeTypeOf('number');
		}
	});

	it('are kept in the folder of their group and do not share a place inside it', () => {
		const places = new Set<string>();
		for (const one of pages) {
			const folder = one.path.includes('/') ? one.path.split('/')[0] : one.path;
			expect(one.group!.toLowerCase(), one.path).toBe(folder);
			const place = `${one.group}:${one.order}`;
			expect(places.has(place), `${one.path} repeats the order ${one.order}`).toBe(false);
			places.add(place);
		}
	});

	it('tell in a sentence what each component of the canvas is, in the words of its board', () => {
		for (const one of pages.filter((page) => page.group === 'Components')) expect(one.description, `${one.path} has no description`).toMatch(/\S.*[.)]$/);
	});
});
