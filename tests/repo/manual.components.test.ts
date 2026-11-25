import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { boards, foundationBoards } from './playground/manual/components';

const dir = fileURLToPath(new URL('./playground/pieces/', import.meta.url));
const pieces = readdirSync(dir)
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => ({ name: file.replace('.svelte', ''), board: readFileSync(join(dir, file), 'utf8').match(/export const piece = \{[\s\S]*?board: '([^']+)'/)![1] }));

describe('the boards of the canvas that the manual shows', () => {
	it('names the board of every piece as the canvas titles it, in the components or in the few foundations that draw a piece', () => {
		const known = [...boards.map((one) => one.board), ...foundationBoards];
		for (const piece of pieces) expect(known, `${piece.name}: board "${piece.board}"`).toContain(piece.board);
	});
});
