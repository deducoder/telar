import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

/** The approved captures, kept in the repo, and where a comparison that fails leaves what to look at. */
export interface Folders {
	approved: string;
	differences: string;
}

/** `Sheet.dark.390.png` is the gallery of a piece; `Sheet.half-sheet.dark.390.png`, one of the states it opens with a tap. */
export const captureName = (piece: string, theme: 'light' | 'dark', width: number, state?: string) =>
	[piece, ...(state ? [state.toLowerCase().replaceAll(' ', '-')] : []), theme, width, 'png'].join('.');

/** Whether two images have the same size and the same pixels, with `diff` painted red where they do not. */
const samePixels = (before: PNG, after: PNG) => {
	const width = Math.max(before.width, after.width);
	const height = Math.max(before.height, after.height);
	const diff = new PNG({ width, height });
	const changed = pixelmatch(onto(before, width, height).data, onto(after, width, height).data, diff.data, width, height, {
		threshold: 0,
		includeAA: true
	});
	const resized = before.width !== after.width || before.height !== after.height;
	return { same: !changed && !resized, changed, resized, diff };
};

/** The image drawn at the top left of a transparent one of a larger size, so two sizes can be compared pixel by pixel. */
const onto = (image: PNG, width: number, height: number): PNG => {
	const canvas = new PNG({ width, height });
	PNG.bitblt(image, canvas, 0, 0, image.width, image.height, 0, 0);
	return canvas;
};

/** The three images a comparison that fails leaves of a capture. */
const KINDS = ['expected', 'actual', 'diff'] as const;
type Kind = (typeof KINDS)[number];

const differenceFiles = (name: string, differences: string) => {
	const left = (kind: Kind) => join(differences, name.replace(/\.png$/, `.${kind}.png`));
	return { left, clear: () => KINDS.forEach((kind) => rmSync(left(kind), { force: true })) };
};

/**
 * Compares a new capture with the approved one of its name, with no tolerance: one pixel of difference fails. Returns what
 * failed, or nothing, and leaves in `differences` the approved image, the new one and the two with what changed in red.
 */
export function compareCapture(name: string, actual: Buffer, { approved, differences }: Folders): string | undefined {
	const { left, clear } = differenceFiles(name, differences);
	const leave = (kind: Kind, body: Buffer) => {
		mkdirSync(differences, { recursive: true });
		writeFileSync(left(kind), body);
	};
	clear();
	const file = join(approved, name);
	if (!existsSync(file)) {
		leave('actual', actual);
		return `${name}: there is no approved capture`;
	}
	const expected = readFileSync(file);
	// The same bytes are the same pixels, with nothing to decode
	if (expected.equals(actual)) return undefined;
	const [before, after] = [PNG.sync.read(expected), PNG.sync.read(actual)];
	const { same, changed, resized, diff } = samePixels(before, after);
	if (same) return undefined;
	leave('expected', expected);
	leave('actual', actual);
	leave('diff', PNG.sync.write(diff));
	const size = resized ? `, and its size went from ${before.width}×${before.height} to ${after.width}×${after.height}` : '';
	return `${name}: ${changed} ${changed === 1 ? 'pixel differs' : 'pixels differ'} from the approved capture${size}`;
}

/** The approved captures that none of `names` compares with: of a piece, a mode or a width that is no longer captured. */
export function orphanCaptures(names: string[], approved: string): string[] {
	const kept = new Set(names);
	return existsSync(approved) ? readdirSync(approved).filter((file) => file.endsWith('.png') && !kept.has(file)) : [];
}

/**
 * Makes a new capture the approved one. A drawing that did not change keeps its file as it is, so a change in the repo
 * only holds the captures that look different.
 */
export function approveCapture(name: string, actual: Buffer, { approved, differences }: Folders): void {
	differenceFiles(name, differences).clear();
	const file = join(approved, name);
	if (existsSync(file) && samePixels(PNG.sync.read(readFileSync(file)), PNG.sync.read(actual)).same) return;
	mkdirSync(approved, { recursive: true });
	writeFileSync(file, actual);
}

/** Removes the approved captures that none of `names` compares with. */
export function removeOrphans(names: string[], approved: string): void {
	for (const file of orphanCaptures(names, approved)) rmSync(join(approved, file));
}
