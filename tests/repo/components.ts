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
