import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The README of the repository and the one of each folder that has its own. Those of the components are read apart, by `components-readme.ts`. */
export function readmes(root: string): string[] {
	const folders = (dir: string) => readdirSync(join(root, dir), { withFileTypes: true }).filter((one) => one.isDirectory()).map((one) => join(dir, one.name));
	return ['.', ...folders('.').filter((dir) => !['node_modules', 'dist', 'components'].includes(dir)), ...folders('tests')].map((dir) => join(dir, 'README.md')).filter((path) => existsSync(join(root, path))).sort();
}

/** The address GitHub gives to each heading of a page. */
function anchors(text: string): string[] {
	return [...text.matchAll(/^#+ (.+)$/gm)].map((found) => found[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-'));
}

/** The links of those pages to a file or a heading that this repository does not have, relative or by its address in GitHub, with the page. Any other address is not looked at. */
export function brokenLinks(root: string, paths: string[]): string[] {
	return paths.flatMap((path) => {
		const text = readFileSync(join(root, path), 'utf8');
		return [...text.matchAll(/\]\(([^)\s]+)\)/g)]
			.map((found) => found[1])
			.filter((link) => {
				const own = link.match(/^https:\/\/github\.com\/deducoder\/telar(?:\/(?:blob|tree)\/[^/]+\/([^#]*))?(?:#(.*))?$/);
				if (!own && /^[a-z]+:/i.test(link)) return false;
				const [target, anchor] = own ? [own[1] || 'README.md', own[2]] : [link.split('#')[0] ? join(dirname(path), link.split('#')[0]) : path, link.split('#')[1]];
				return !existsSync(join(root, target)) || (Boolean(anchor) && !anchors(readFileSync(join(root, target), 'utf8')).includes(anchor!));
			})
			.map((link) => `${path}: ${link}`);
	});
}

/** What a script writes and Git does not keep, so it is not there until the script runs. */
const WRITTEN_BY_A_SCRIPT = ['tests/visual/differences/'];

/** The paths in backticks of those pages that start at a folder of the repository and are not there, with the page. One with a part to fill in (`<Nombre>`, `*`) is not looked at. */
export function missingPaths(root: string, paths: string[]): string[] {
	const folders = readdirSync(root, { withFileTypes: true }).filter((one) => one.isDirectory() && one.name !== 'node_modules').map((one) => one.name);
	return paths.flatMap((path) =>
		[...readFileSync(join(root, path), 'utf8').matchAll(/(?<!`)`([\w.-]+\/[\w./-]*)`(?!`)/g)]
			.map((found) => found[1])
			.filter((name) => folders.includes(name.split('/')[0]) && !WRITTEN_BY_A_SCRIPT.includes(name) && !existsSync(join(root, name)))
			.map((name) => `${path}: ${name}`)
	);
}
