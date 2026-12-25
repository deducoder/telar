import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** The README of the repository and the one of each folder that has its own. Those of the components are read apart, by `components-readme.ts`. */
export function readmes(root: string): string[] {
	const folders = (dir: string) => readdirSync(join(root, dir), { withFileTypes: true }).filter((one) => one.isDirectory()).map((one) => join(dir, one.name));
	return ['.', ...folders('.').filter((dir) => !['node_modules', 'dist', 'components'].includes(dir)), ...folders('tests')].map((dir) => join(dir, 'README.md')).filter((path) => existsSync(join(root, path))).sort();
}
