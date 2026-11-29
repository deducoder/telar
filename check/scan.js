// What a product has to change for a version of Telar: its files are read line by line and nothing is written. It is plain
// JavaScript because it runs from `node_modules` of the product, where Node does not run TypeScript.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * A public name that is gone or is going: `t-x` a class, `--x` a token, `accent:x` and `pair:x` ids, `./x.js` a file of
 * the package.
 * @typedef {{ name: string, replacedBy: string, removedIn: string, state: 'removed' | 'deprecated' }} Gone
 * @typedef {{ gone: Gone[], internal: string[] }} Names
 * @typedef {{ file: string, line: number, name: string, reason: string }} Use
 */

const READ = /\.(svelte|html|css|scss|sass|less|[cm]?[jt]sx?|vue|astro)$/;
/** What a product builds or installs, which it does not write. */
const SKIPPED = new Set(['node_modules', 'dist', 'build', '.svelte-kit', '.git']);

/** @returns {Promise<string[]>} */
async function filesOf(path) {
	if (!(await stat(path)).isDirectory()) return [path];
	const entries = await readdir(path, { withFileTypes: true });
	const found = await Promise.all(
		entries.map((entry) => {
			if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : filesOf(join(path, entry.name));
			return READ.test(entry.name) ? [join(path, entry.name)] : [];
		})
	);
	return found.flat();
}

const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** How a product writes a name: whole, so a class of its own that only contains it does not count. */
function written(name) {
	const [kind, id] = name.split(':');
	// An id is the value of its attribute: in markup, in `setAttribute` and as a property of an object
	if (id !== undefined) {
		const key = kind === 'accent' ? '(?:data-accent|(?<![\\w-])accent)' : 'data-type';
		return new RegExp(`${key}["']?\\s*[=:,]\\s*[{\\s]*["'\`]?${literal(id)}(?![\\w-])`);
	}
	if (name.startsWith('./')) return new RegExp(`(?<![\\w-])telar/${literal(name.slice(2))}(?![\\w-])`);
	return new RegExp(`(?<![\\w-])${literal(name)}(?![\\w-])`);
}

const reasonOf = ({ state, removedIn, replacedBy }) => `${state === 'removed' ? 'is removed' : 'is deprecated and removed'} in v${removedIn}: use ${replacedBy}`;

/**
 * The uses in `paths` (files or folders) of what Telar removes or deprecates.
 * @param {string[]} paths
 * @param {Names} names
 * @returns {Promise<{ uses: Use[] }>}
 */
export async function scan(paths, names) {
	const files = [...new Set((await Promise.all(paths.map(filesOf))).flat())].sort();
	const wanted = names.gone.map((one) => ({ name: one.name, reason: reasonOf(one), pattern: written(one.name) }));
	/** @type {Use[]} */
	const uses = [];
	for (const file of files) {
		const lines = (await readFile(file, 'utf8')).split('\n');
		lines.forEach((text, at) => {
			for (const { name, reason, pattern } of wanted) if (pattern.test(text)) uses.push({ file, line: at + 1, name, reason });
		});
	}
	return { uses };
}
