import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

/** A source file of `components/`: its name, and its path from that folder. */
export interface Source {
	name: string;
	path: string;
}

/** The sources of `components/` at any depth: every file but the tests that live with them and the types generated beside them. */
export function componentSources(root: string): Source[] {
	const base = join(root, 'components');
	return readdirSync(base, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => ({ name: entry.name, path: relative(base, join(entry.parentPath, entry.name)) }))
		.filter(({ name, path }) => !path.split('/').includes('tests') && !/\.test\.ts$/.test(name) && !/\.d\.ts$/.test(name))
		.sort((a, b) => (a.path < b.path ? -1 : 1));
}

/** The components of the package, each `.svelte` among the sources: its name and its path from `components/`. */
export function components(root: string): Source[] {
	return componentSources(root)
		.filter(({ name }) => name.endsWith('.svelte'))
		.map(({ name, path }) => ({ name: name.replace('.svelte', ''), path }));
}

/** What a source imports or exports from a relative path, as it writes it, over one line or several. */
export function relativeImports(source: string): string[] {
	return [...source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.[^'"]+)['"]/g)].map((found) => found[1]);
}
