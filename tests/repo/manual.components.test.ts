import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { boards, foundationBoards, offCanvas } from './playground/manual/components';

const dir = fileURLToPath(new URL('./playground/pieces/', import.meta.url));
const pieces = readdirSync(dir)
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => ({ name: file.replace('.svelte', ''), board: readFileSync(join(dir, file), 'utf8').match(/export const piece = \{[\s\S]*?board: '([^']+)'/)![1] }));

describe('the boards of the canvas that the manual shows', () => {
	it('names the board of every piece as the canvas titles it, in the components or in the few foundations that draw a piece', () => {
		const known = [...boards.map((one) => one.board), ...offCanvas.map((one) => one.board), ...foundationBoards];
		for (const piece of pieces) expect(known, `${piece.name}: board "${piece.board}"`).toContain(piece.board);
	});

	it('has a page for every board, in the group of the components', () => {
		const root = fileURLToPath(new URL('./playground/manual/pages/', import.meta.url));
		for (const one of boards) {
			const file = join(root, `${one.path}.svelte`);
			expect(existsSync(file), `${one.board} has no page ${one.path}`).toBe(true);
			expect(readFileSync(file, 'utf8'), one.path).toContain(`group: 'Components', `);
		}
	});

	it('has no page of components that is not a board of the canvas or one it declares as off the canvas', () => {
		const root = fileURLToPath(new URL('./playground/manual/pages/components/', import.meta.url));
		expect(readdirSync(root).map((file) => `components/${file.replace('.svelte', '')}`).sort()).toEqual([...boards, ...offCanvas].map((one) => one.path).sort());
	});

	it('gives every piece to one board only: the page of the board of its canvas', () => {
		expect(new Set(boards.map((one) => one.board)).size).toBe(boards.length);
		expect(new Set(boards.map((one) => one.path)).size).toBe(boards.length);
		for (const piece of pieces) expect(boards.filter((one) => one.board === piece.board).length, piece.name).toBeLessThanOrEqual(1);
	});
});
