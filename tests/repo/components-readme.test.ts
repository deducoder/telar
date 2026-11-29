import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { componentSources } from './components';

const root = fileURLToPath(new URL('../../', import.meta.url));
const SECTIONS = ['Props', 'Snippets', 'Events', 'Internal props', 'Internal pieces', 'Tests'];

const components = componentSources(root)
	.filter(({ name }) => name.endsWith('.svelte'))
	.map(({ name }) => name.replace('.svelte', ''));

const read = (name: string, file: string) => readFileSync(join(root, 'components', name, file), 'utf8');
const readme = (name: string) => (existsSync(join(root, 'components', name, 'README.md')) ? read(name, 'README.md') : '');

/** The first backticked name of every row or bullet under a `## <heading>`. */
function listed(text: string, heading: string): string[] {
	const body = text.split(/^## /m).find((part) => part.startsWith(`${heading}\n`)) ?? '';
	return [...body.matchAll(/^(?:\| |- )`([^`]+)`/gm)].map((found) => found[1]).sort();
}

/** What a component imports from `components/`: another component by its name, a shared helper as `shared/<name>`, its own by its name. */
function pieces(source: string): string[] {
	const found = [...source.matchAll(/^\s*import\s+(?:[^';]*?\sfrom\s+)?'(\.[^']+)'/gm)];
	return [...new Set(found.map(([, from]) => from.replace(/^\.\.\/(?=shared\/)|^.*\//, '').replace(/\.(svelte|js)$/, '')))].sort();
}

describe('the README of each component', () => {
	it('is there for the 50 of them', () => {
		expect(components.length).toBeGreaterThanOrEqual(50);
		expect(components.filter((name) => !readme(name))).toEqual([]);
	});

	it('is titled with its name and says what the component is before its first section', () => {
		for (const name of components) {
			const [title, ...rest] = readme(name).split(/^## /m)[0].trim().split('\n');
			expect(title, name).toBe(`# ${name}`);
			expect(rest.join(' ').trim(), name).not.toBe('');
		}
	});

	it('has only the sections of its API, its pieces and its tests, in that order, and no use, states or examples', () => {
		for (const name of components) {
			const text = readme(name);
			const headings = [...text.matchAll(/^## (.+)$/gm)].map((found) => found[1]);
			expect(headings, name).toEqual(SECTIONS.filter((section) => headings.includes(section)));
			expect(headings, name).toContain('Tests');
			expect(text, name).not.toMatch(/^```|^###/m);
		}
	});

	it('says what each of its test files checks, and names no other', () => {
		for (const name of components) {
			const files = readdirSync(join(root, 'components', name, 'tests')).map((file) => `tests/${file}`);
			expect(listed(readme(name), 'Tests'), name).toEqual(files.sort());
			expect(readme(name), name).not.toMatch(/^\| `tests\/[^`]+` \|\s*\|$/m);
		}
	});

	it('finds a piece whose import is written over several lines', () => {
		const source = "\timport type { Snippet } from 'svelte';\n\timport {\n\t\trelease,\n\t\tCLOSE_SPEED\n\t} from '../shared/sheet-drag';\n\timport '../shared/hold.js';\n";
		expect(pieces(source)).toEqual(['shared/hold', 'shared/sheet-drag']);
	});

	it('lists the pieces it is made of: what it imports from components/, and no other', () => {
		for (const name of components) expect(listed(readme(name), 'Internal pieces'), name).toEqual(pieces(read(name, `${name}.svelte`)));
	});
});
