import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/lists';
import { said } from './written';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/lists/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'group-or-loose');
const tags = (code: string, pattern: RegExp) => [...code.matchAll(pattern)].map((one) => one[0]);

describe('the Lists page of the manual says which piece a single row that is tapped is', () => {
	it('says that a group with one row that is tapped is a loose row, lit whole, and that the frame stays for groups of several rows', () => {
		expect(section).toBeDefined();
		const text = said(section!.blocks).join('\n');
		expect(text).toMatch(/Un grupo con una sola fila que se toca no es un grupo: va como fila suelta \(<code>t-row<\/code>\) y se enciende completa/);
		expect(text).toMatch(/El marco al tocar queda solo en los grupos de varias filas, donde dice cuál se toca/);
		const table = section!.blocks.flatMap((block) => (block.type === 'table' ? block.rows : []));
		expect(table.find((row) => row[0] === 'Una sola fila que se toca')?.[1]).toBe('Suelta, como fila');
	});

	it('says the loose row is for a group that by its nature always has one row, and a list that has one item today keeps its group', () => {
		const text = said(section!.blocks).join('\n');
		expect(text).toMatch(/La fila suelta es para un grupo que, por su naturaleza, siempre tiene una sola fila que se toca/);
		expect(text).toMatch(/Una lista que puede tener uno o más elementos se queda en su grupo aunque hoy tenga uno/);
		const table = section!.blocks.flatMap((block) => (block.type === 'table' ? block.rows : []));
		expect(table.find((row) => row[0] === 'Una lista que hoy tiene un elemento')?.[1]).toBe('En su grupo');
	});

	it('shows the loose row and the group at rest and pressed, and a list with one item in its group, with no color of its own', () => {
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['group-or-loose']);
		const code = example('group-or-loose');
		const loose = tags(code, /<a class="t-row[^"]*"/g);
		expect(loose).toEqual(['<a class="t-row"', '<a class="t-row is-active"']);
		const groups = code.split('<List ').slice(1);
		expect(groups).toHaveLength(3);
		const rows = groups.map((group) => tags(group, /<ListItem [^>]*href="#" \/>/g).length);
		// The last one, a list with one item, keeps its group
		expect(rows).toEqual([3, 3, 1]);
		// Only the row in the middle of the second group is pressed
		expect(code).toMatch(/querySelectorAll\('a'\)\[1\]\.classList\.add\('is-active'\)/);
		expect(code.split('{@attach pressed}')).toHaveLength(2);
		expect(code.split('{@attach pressed}')[1].indexOf('Grupo, al tocar')).toBeLessThan(code.split('{@attach pressed}')[1].indexOf('Lista con un elemento'));
		expect(code).not.toMatch(/background/);
		expect(tags(code, /<span class="t-help">[^<]+/g).map((one) => one.replace(/.*>/, ''))).toEqual(['Fila suelta', 'Fila suelta, al tocar', 'Grupo de varias filas', 'Grupo, al tocar', 'Lista con un elemento']);
	});
});
