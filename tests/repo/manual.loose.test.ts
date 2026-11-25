import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const dir = fileURLToPath(new URL('./playground/manual/docs/', import.meta.url));
const boards = readdirSync(dir).filter((file) => file.endsWith('.ts') && file !== 'types.ts').map((file) => file.slice(0, -3));
const demos = boards.flatMap((board) => readdirSync(join(dir, board)).filter((file) => file.endsWith('.svelte')).map((file) => ({ board, id: file.slice(0, -7), code: readFileSync(join(dir, board, file), 'utf8') })));

// The pieces of a simulated device: the phone and the desktop of a mock, their status bar and their home indicator
const DEVICE = new Set(['phone', 'nf-phone', 'nf-desk', 'sb-desk', 'sb', 'sbr', 'sb-r', 'hi', 'scr', 'home']);

describe('the examples of the manual are the component loose, with no device simulated around it (TELAR-242)', () => {
	it('has examples to check', () => {
		expect(demos.length).toBeGreaterThan(50);
	});

	it('draws no phone or desktop in the code of an example: no status bar, no home indicator, no screen of sample around the component', () => {
		const withDevice = demos.filter(({ code }) => [...code.replace(/<style>[\s\S]*<\/style>/, '').matchAll(/class="([^"]*)"/g)].some((one) => one[1].split(/\s+/).some((name) => DEVICE.has(name)))).map(({ board, id }) => `${board}/${id}`);
		expect(withDevice).toEqual([]);
	});

	it('does not ask the page for a phone around an example (`phone` of its block)', () => {
		const asking = boards.filter((board) => /\bphone\s*:/.test(readFileSync(join(dir, `${board}.ts`), 'utf8')));
		expect(asking).toEqual([]);
	});
});
