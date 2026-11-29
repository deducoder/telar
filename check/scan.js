// What a product has to change for a version of Telar: its files are read line by line and nothing is written. It is plain
// JavaScript because it runs from `node_modules` of the product, where Node does not run TypeScript.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { passedProps } from './props.js';

/**
 * A public name that is gone or is going: `t-x` a class, `--x` a token, `accent:x` and `pair:x` ids, `./x.js` a file of
 * the package and `Component.prop` a prop.
 * @typedef {{ name: string, replacedBy: string, removedIn: string, state: 'removed' | 'deprecated' }} Gone
 * @typedef {{ gone: Gone[], internal: string[] }} Names
 * @typedef {{ file: string, line: number, name: string, reason: string }} Use
 * @typedef {{ file: string, why: string }} Unreadable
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

const PROP = /^[A-Z]\w*\.\w+$/;

const INTERNAL = 'is an internal piece of Telar: take it out of your markup, CSS and tests';

const reasonOf = ({ state, removedIn, replacedBy }) => `${state === 'removed' ? 'is removed' : 'is deprecated and removed'} in v${removedIn}: use ${replacedBy}`;

/**
 * The uses in `paths` (files or folders) of what Telar removes or deprecates and of its internal pieces, and the files that
 * could not be read.
 * @param {string[]} paths
 * @param {Names} names
 * @returns {Promise<{ uses: Use[], unreadable: Unreadable[] }>}
 */
export async function scan(paths, names) {
	const files = [...new Set((await Promise.all(paths.map(filesOf))).flat())].sort();
	// A class that is both internal and going is told once, as going: that one has a replacement
	const going = new Set(names.gone.map((one) => one.name));
	const wanted = [
		...names.gone.filter((one) => !PROP.test(one.name)).map((one) => ({ name: one.name, reason: reasonOf(one) })),
		...names.internal.filter((name) => !going.has(name)).map((name) => ({ name, reason: INTERNAL }))
	].map((one) => ({ ...one, pattern: written(one.name) }));
	const props = new Map(names.gone.filter((one) => PROP.test(one.name)).map((one) => [one.name, reasonOf(one)]));
	/** @type {Use[]} */
	const uses = [];
	/** @type {Unreadable[]} */
	const unreadable = [];
	for (const file of files) {
		const source = await readFile(file, 'utf8');
		/** @type {Use[]} */
		const here = [];
		source.split('\n').forEach((text, at) => {
			for (const { name, reason, pattern } of wanted) if (pattern.test(text)) here.push({ file, line: at + 1, name, reason });
		});
		if (props.size && file.endsWith('.svelte')) {
			try {
				for (const { name, line } of await passedProps(source)) if (props.has(name)) here.push({ file, line, name, reason: props.get(name) });
			} catch (error) {
				unreadable.push({ file, why: error.message.split('\n')[0] });
			}
		}
		uses.push(...here.sort((a, b) => a.line - b.line));
	}
	return { uses, unreadable };
}
