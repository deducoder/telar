// What Telar removed, deprecates and keeps to itself, read from the files of the package this runs from.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** How a component deprecates a prop or itself: the replacement is a name, a list of names or nothing. The tests of the repository read the sources with this same pattern. */
export const CALL = /deprecated\(\{\s*component: '([^']+)',\s*name: '([^']+)',\s*(?:replacement: ('[^']+'|\[[^\]]+\]),\s*)?removedIn: '([^']+)'\s*\}\)/g;

/** The names of a replacement as a call writes it: `'Card'`, `['QrCode', 'CopyButton']` or none. */
export const replacementsOf = (written = '') => [...written.matchAll(/'([^']+)'/g)].map((found) => found[1]);

/** The names one after the other: `A`, `A and B`, `A, B and C`. */
const listOf = (names) => names.join(', ').replace(/, ([^,]*)$/, ' and $1');

/** The public name of what a component deprecates: one of its props, or the whole component when it gives its own name. */
export const publicName = (component, name) => (name === component ? component : `${component}.${name}`);

/**
 * @param {string} root The folder of the package.
 * @returns {import('./scan.js').Names}
 */
export function loadNames(root) {
	const json = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));
	// A prop that only changes its type, or a name that only changes what it does, is still there
	const listed = (path, state) => Object.entries(json(path)).filter(([, entry]) => !entry.retyped && !entry.changed).map(([name, { replacedBy, removedIn }]) => ({ name, replacedBy, removedIn, state }));
	// A prop that is still there and takes less than before: only some texts, or no text with some types
	const narrowed = Object.entries(json('check/removed.json')).filter(([, entry]) => entry.only || entry.number).map(([name, { since, only, number }]) => ({ name, since, only, number }));
	// A prop is deprecated where its component says so
	const props = readdirSync(join(root, 'dist/svelte'), { recursive: true, encoding: 'utf8' })
		// svelte-package turns a script in TypeScript into `.js`
		.filter((path) => /\.(svelte|js)$/.test(path) && !path.split('/').includes('tests'))
		.sort()
		.flatMap((path) => [...readFileSync(join(root, 'dist/svelte', path), 'utf8').matchAll(CALL)])
		.map(([, component, name, written, removedIn]) => ({ name: publicName(component, name), replacedBy: listOf(replacementsOf(written)) || undefined, removedIn, state: /** @type {const} */ ('deprecated') }));
	return {
		narrowed,
		gone: [...listed('check/removed.json', 'removed'), ...listed('styles/deprecated.json', 'deprecated'), ...listed('tokens/deprecated.json', 'deprecated'), ...props],
		internal: Object.entries(json('styles/pieces.json'))
			.filter(([, scope]) => scope === 'internal')
			.map(([name]) => name)
	};
}
