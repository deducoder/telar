import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { approveCapture, captureName, compareCapture, orphanCaptures, removeOrphans } from './compare';

/** A white image, with the pixels of `dots` painted black. */
const image = (width: number, height: number, dots: [number, number][] = []) => {
	const png = new PNG({ width, height });
	png.data.fill(255);
	for (const [x, y] of dots) png.data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
	return PNG.sync.write(png);
};

let root: string;
let folders: { approved: string; differences: string };
const name = captureName('Button', 'dark', 390);
const left = (kind: string) => join(folders.differences, name.replace('.png', `.${kind}.png`));

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'telar-captures-'));
	folders = { approved: root, differences: join(root, 'differences') };
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('the comparison of a capture with the approved one', () => {
	it('is named by its piece, its mode and its width', () => {
		expect(name).toBe('Button.dark.390.png');
	});

	it('passes when the piece is drawn the same, and leaves nothing behind', () => {
		writeFileSync(join(root, name), image(8, 6, [[1, 1]]));
		expect(compareCapture(name, image(8, 6, [[1, 1]]), folders)).toBeUndefined();
		expect(existsSync(folders.differences)).toBe(false);
	});

	it('fails by one pixel, naming the capture, and leaves the approved one, the new one and their difference', () => {
		writeFileSync(join(root, name), image(8, 6));
		const failure = compareCapture(name, image(8, 6, [[3, 2]]), folders);
		expect(failure).toContain(name);
		expect(failure).toContain('1 pixel');
		for (const kind of ['expected', 'actual', 'diff']) expect(existsSync(left(kind)), kind).toBe(true);
	});

	it('fails when the size changes, with the two sizes, and shows where they differ', () => {
		writeFileSync(join(root, name), image(8, 6));
		const failure = compareCapture(name, image(8, 9), folders);
		expect(failure).toContain('8×6');
		expect(failure).toContain('8×9');
		const diff = PNG.sync.read(readFileSync(left('diff')));
		expect([diff.width, diff.height]).toEqual([8, 9]);
	});

	it('fails when there is no approved capture, and leaves the new one to look at', () => {
		const failure = compareCapture(name, image(8, 6), folders);
		expect(failure).toContain('no approved capture');
		expect(existsSync(left('actual'))).toBe(true);
		expect(existsSync(join(root, name))).toBe(false);
	});

	it('leaves nothing of an earlier comparison of a capture, so what is there is of the last one', () => {
		writeFileSync(join(root, name), image(8, 6));
		compareCapture(name, image(8, 6, [[3, 2]]), folders);
		expect(compareCapture(name, image(8, 6), folders)).toBeUndefined();
		for (const kind of ['expected', 'actual', 'diff']) expect(existsSync(left(kind)), kind).toBe(false);
	});

	it('leaves no difference of a capture that is approved after it failed', () => {
		writeFileSync(join(root, name), image(8, 6));
		const changed = image(8, 6, [[3, 2]]);
		compareCapture(name, changed, folders);
		approveCapture(name, changed, folders);
		for (const kind of ['expected', 'actual', 'diff']) expect(existsSync(left(kind)), kind).toBe(false);
	});

	it('finds the approved captures that no piece draws anymore', () => {
		writeFileSync(join(root, name), image(1, 1));
		writeFileSync(join(root, 'Gone.light.390.png'), image(1, 1));
		expect(orphanCaptures([name], root)).toEqual(['Gone.light.390.png']);
	});

	it('passes a drawing that changed on purpose once its capture is approved', () => {
		writeFileSync(join(root, name), image(8, 6));
		const changed = image(8, 9, [[3, 2]]);
		expect(compareCapture(name, changed, folders)).toBeDefined();
		approveCapture(name, changed, folders);
		expect(compareCapture(name, changed, folders)).toBeUndefined();
	});

	it('leaves the file of an approved capture as it is when the drawing did not change', () => {
		// The same pixels written another way, as another version of the encoder would: approving must not touch the file
		const kept = PNG.sync.write(PNG.sync.read(image(8, 6)), { deflateLevel: 0 });
		writeFileSync(join(root, name), kept);
		approveCapture(name, image(8, 6), folders);
		expect(readFileSync(join(root, name)).equals(kept)).toBe(true);
	});

	it('creates the folder of the approved captures with the first one', () => {
		const first = join(root, 'first');
		approveCapture(name, image(2, 2), { ...folders, approved: first });
		expect(existsSync(join(first, name))).toBe(true);
	});

	it('removes only the approved captures that nothing compares with', () => {
		writeFileSync(join(root, name), image(1, 1));
		writeFileSync(join(root, 'Gone.light.390.png'), image(1, 1));
		removeOrphans([name], root);
		expect(existsSync(join(root, name))).toBe(true);
		expect(existsSync(join(root, 'Gone.light.390.png'))).toBe(false);
	});
});
