import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { componentSources, relativeImports } from './components';

function filesUnder(dir: string): string[] {
	if (!existsSync(dir)) return [];
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? filesUnder(path) : [path];
	});
}

/** Files of `tokens/` that refer to something of `styles/`: tokens never uses styles. */
export function tokensUsingStyles(root: string): string[] {
	return filesUnder(join(root, 'tokens'))
		.filter((file) => /(^|[^\w-])styles\/|\.\.\/styles(?![\w-])/.test(readFileSync(file, 'utf8')))
		.map((file) => relative(root, file))
		.sort();
}

/** Files of `tokens/` and `styles/` that refer to `components/`: components use styles and tokens, never the reverse. */
export function lowerDomainsUsingComponents(root: string): string[] {
	return [...filesUnder(join(root, 'tokens')), ...filesUnder(join(root, 'styles'))]
		.filter((file) => /(^|[^\w-])components\/|\.\.\/components(?![\w-])/.test(readFileSync(file, 'utf8')))
		.map((file) => relative(root, file))
		.sort();
}

export const ENTRIES = ['./tokens.css', './telar.css', './theme-boot.js', './hold.js', './page-change.js', './testing', './components/*.svelte'];

/** Keys of `exports` that publish anything other than the public entries. */
export function exportsOutsideEntries(pkg: { exports?: Record<string, unknown> }): string[] {
	return Object.keys(pkg.exports ?? {})
		.filter((key) => !ENTRIES.includes(key))
		.sort();
}

/** The helpers a product imports by a path of their own. */
export const PUBLIC_HELPERS = ['hold.js', 'theme-boot.js', 'page-change.ts'];

/** The helpers that any component may use, so they live in `shared/` before the first one does. */
export const FOR_EVERY_COMPONENT = ['deprecated.ts'];

/** Who imports each helper of `components/` (a source that is not a component), by their paths from that folder. */
function helperImporters(root: string): Map<string, string[]> {
	const sources = componentSources(root).filter(({ name }) => /\.(svelte|ts|js)$/.test(name));
	const found = new Map<string, string[]>(sources.filter(({ name }) => !name.endsWith('.svelte')).map(({ path }) => [path, []]));
	for (const { path } of sources) {
		const source = readFileSync(join(root, 'components', path), 'utf8');
		for (const specifier of relativeImports(source)) {
			const target = join(dirname(path), specifier);
			const helper = [target, `${target}.ts`, `${target}.js`, target.replace(/\.js$/, '.ts')].find((one) => found.has(one));
			if (helper) found.get(helper)!.push(path);
		}
	}
	return found;
}

/** Helpers on the wrong side of `components/shared/`: a public one, one for every component or one that several files use goes there, and no other. */
export function helpersOutOfPlace(root: string): string[] {
	return [...helperImporters(root)]
		.filter(([path, importers]) => {
			const shared = [...PUBLIC_HELPERS, ...FOR_EVERY_COMPONENT].includes(path.split('/').pop()!) || new Set(importers).size > 1;
			return shared !== path.startsWith('shared/');
		})
		.map(([path]) => `components/${path}`)
		.sort();
}

/**
 * Files of `components/` outside the folder they belong to: each component has `<Name>/<Name>.svelte`, its tests go in the
 * `tests/` of a folder, a helper out of `shared/` sits with the one component that uses it, and nothing is loose at the root.
 */
export function componentsOutOfPlace(root: string): string[] {
	const base = join(root, 'components');
	const files = filesUnder(base).map((file) => relative(base, file));
	const components = new Set(files.filter((path) => /^([^/]+)\/\1\.svelte$/.test(path)).map((path) => path.split('/')[0]));
	const misplacedHelpers = [...helperImporters(root)]
		.filter(([path, importers]) => !path.startsWith('shared/') && importers.some((one) => dirname(one) !== dirname(path)))
		.map(([path]) => path);
	const misplaced = files.filter((path) => {
		const [folder, ...rest] = path.split('/');
		if (rest.length === 0 || (folder !== 'shared' && !components.has(folder))) return true;
		if (/\.test\.ts$/.test(path)) return !(rest.length === 2 && rest[0] === 'tests');
		if (path.endsWith('.svelte') && rest[0] !== 'tests') return path !== `${folder}/${folder}.svelte`;
		return false;
	});
	return [...new Set([...misplaced, ...misplacedHelpers])].map((path) => `components/${path}`).sort();
}

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stringsIn(value: unknown): string[] {
	if (typeof value === 'string') return [value];
	if (value && typeof value === 'object') return Object.values(value).flatMap(stringsIn);
	return [];
}

/** Values that `tokens/tokens.json` owns: every hex color and every quoted family name of the type pairs. */
function tokenValues(root: string): string[] {
	const path = join(root, 'tokens', 'tokens.json');
	if (!existsSync(path)) return [];
	const tokens = JSON.parse(readFileSync(path, 'utf8'));
	const colors = stringsIn(tokens.color)
		.filter((value) => /^#[0-9a-f]{3,8}$/i.test(value))
		.map((value) => value.toLowerCase());
	const families = stringsIn([tokens.type?.families, tokens.type?.pairs]).flatMap((value) =>
		[...value.matchAll(/"([^"]+)"/g)].map((match) => match[1]),
	);
	return [...new Set([...colors, ...families])];
}

/** `<css file>: <value>` for each token value that a stylesheet of `styles/` writes by hand instead of using a variable. */
export function valuesWrittenByHand(root: string): string[] {
	const values = tokenValues(root);
	return filesUnder(join(root, 'styles'))
		.filter((file) => file.endsWith('.css'))
		.sort()
		.flatMap((file) => {
			const css = readFileSync(file, 'utf8');
			return values
				.filter((value) => (value.startsWith('#') ? new RegExp(`${value}(?![0-9a-f])`, 'i') : new RegExp(`(?<![\\w-])${escapeRegExp(value)}(?![\\w-])`)).test(css))
				.map((value) => `${relative(root, file)}: ${value}`);
		});
}

/** Variables that the markup of a product sets inline, so no stylesheet defines them. */
const INLINE_VARIABLES = ['--tabs', '--segs', '--shown', '--t-cols'];

/**
 * Variables that a stylesheet of `styles/` uses with no fallback and that neither `dist/tokens.css` nor the stylesheets define, by a
 * declaration or by registering it with `@property`, which gives it its initial value.
 */
export function undefinedVariables(root: string): string[] {
	const stylesheets = filesUnder(join(root, 'styles'))
		.filter((file) => file.endsWith('.css'))
		.map((file) => readFileSync(file, 'utf8'))
		.join('\n');
	const tokensPath = join(root, 'dist', 'tokens.css');
	const tokens = existsSync(tokensPath) ? readFileSync(tokensPath, 'utf8') : '';
	const defined = new Set([...`${tokens}\n${stylesheets}`.matchAll(/(?:^|[;{\s])(--[a-z0-9-]+)\s*:|@property\s+(--[a-z0-9-]+)/gi)].map((match) => match[1] ?? match[2]));
	const used = [...stylesheets.matchAll(/var\(\s*(--[a-z0-9-]+)\s*\)/gi)].map((match) => match[1]);
	return [...new Set(used)].filter((name) => !defined.has(name) && !INLINE_VARIABLES.includes(name)).sort();
}
