import { find } from '../../components/CommandPalette/command-palette';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { boards, offCanvas } from './playground/manual/components';
import { indexOf } from './playground/manual/search';
import type { Group } from './playground/manual/routes';

const root = fileURLToPath(new URL('./playground/manual/pages/', import.meta.url));
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : entry.name.endsWith('.svelte') ? [join(dir, entry.name)] : []));
const pages = files(root).map((file) => {
	const declared = readFileSync(file, 'utf8').match(/export const page = \{ title: '([^']*)', group: '([^']*)'/)!;
	return { path: relative(root, file).replace(/\.svelte$/, ''), title: declared[1], group: declared[2] as Group };
});
const entries = indexOf(pages, []);

describe('the manual as the source of the system, with the canvas as an example', () => {
	it('has a page for every foundation and every component of the canvas, and the search finds each one by its name', () => {
		const wanted = pages.filter((one) => one.group !== 'Start');
		expect(wanted.filter((one) => one.group === 'Foundations').length).toBeGreaterThanOrEqual(15);
		expect(wanted.filter((one) => one.group === 'Components').length).toBe(boards.length + offCanvas.length);
		for (const one of wanted) {
			expect(find(entries, [], one.title).map((entry) => entry.path), `${one.title} is not found`).toContain(one.path);
		}
	});
});
