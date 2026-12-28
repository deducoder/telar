import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Tree } from './api';

/** The minor version from which the names are looked for. The ones before left when nothing asked for it, and an entry without a version is a name that changed, not one that left. */
const SINCE = 16;

interface Gone {
	removedIn?: string;
}

/** Every file of the repository, the built ones too: a file that is new and not committed yet counts, one that Git ignores does not. */
export const repository = (root: string): Tree => ({
	files: () =>
		execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 })
			.split('\0')
			.filter((path) => path && lstatSync(join(root, path), { throwIfNoEntry: false })?.isFile()),
	read: (path) => readFileSync(join(root, path), 'utf8')
});

/**
 * The names that v0.16.0 or a later version removed and that mean one thing wherever they are written: a component, a class, a token or a path.
 * A prop (`Card.end`) is left out: its name is a common word or the name of a prop that stays in another component. `types.test.ts` asks
 * the types of each component for the ones of `goneProps`, so one that comes back is found there. A class that only stopped being public is still drawn by Telar.
 */
export function goneNames(tree: Tree): string[] {
	const removed: Record<string, Gone> = JSON.parse(tree.read('check/removed.json') ?? '{}');
	const classes: Record<string, string> = JSON.parse(tree.read('styles/pieces.json') ?? '{}');
	return gone(removed).filter((name) => !name.includes('.') && !(name in classes));
}

const gone = (removed: Record<string, Gone>) =>
	Object.entries(removed)
		.filter(([, { removedIn }]) => {
			const [major, minor] = (removedIn ?? '0.0.0').split('.').map(Number);
			return major > 0 || minor >= SINCE;
		})
		.map(([name]) => name);

/** The props (`Card.end`) and the values of a prop (`Notice.tone.ok`) that v0.16.0 or a later version removed from a component. */
export const goneProps = (removed: Record<string, Gone>): string[] => gone(removed).filter((name) => /^[A-Z]\w*(\.\w+){1,2}$/.test(name));

/** Where one of those names is still written, or names a file: `file:line name`. A file in `but` may name them. */
export function stillNamed(tree: Tree, but: string[] = []): string[] {
	const names = goneNames(tree);
	if (names.length === 0) return [];
	const escaped = names.map((name) => name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).sort((a, b) => b.length - a.length);
	const written = new RegExp(`(?<![\\w-])(?:${escaped.join('|')})(?![\\w-])`, 'g');
	const found = (text: string) => [...new Set(text.match(written) ?? [])];
	return tree
		.files()
		.filter((path) => !but.includes(path))
		.flatMap((path) => {
			const text = /\.(png|jpe?g|webp|woff2?)$/.test(path) ? '' : (tree.read(path) ?? '');
			return [...found(path).map((name) => `${path} ${name}`), ...text.split('\n').flatMap((line, at) => found(line).map((name) => `${path}:${at + 1} ${name}`))];
		});
}
