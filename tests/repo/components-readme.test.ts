import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { componentSources } from './components';
import { propDifferences } from './components-readme';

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

const temporary: string[] = [];

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** A scratch repository with one component, `Probe`, and its README. */
function probe(props: string, text: string): string {
	const dir = mkdtempSync(join(tmpdir(), 'telar-readme-'));
	temporary.push(dir);
	const files = { 'components/Probe/Probe.svelte': `<script lang="ts">\n\tinterface Props {\n${props}\n\t}\n\tlet {}: Props = $props();\n</script>\n`, 'components/Probe/README.md': text };
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}

const rows = (heading: string, ...names: string[]) => `## ${heading}\n\n| Nombre | |\n|---|---|\n${names.map((name) => `| \`${name}\` | |`).join('\n')}\n\n`;

describe('the props of each component and the rows of its README', () => {
	it('are the same in the 50 of them', () => {
		expect(propDifferences(root)).toEqual([]);
	});

	it('are read from the four tables of props, snippets, events and internal props, whatever shape each one has', () => {
		const props = [
			'\t\t/** A doc with a `fake: string` inside. */',
			'\t\tlabel: string;',
			'\t\twords?: { none: string; join: (parts: string[]) => string };',
			'\t\tformat(value: number): string;',
			'\t\tchildren: Snippet;',
			'\t\tonclose?: () => void;',
			"\t\t'aria-label'?: string;",
			'\t\tinternalEnd?: Snippet;'
		].join('\n');
		const text = rows('Props', 'label', 'words', 'format', 'aria-label') + rows('Snippets', 'children') + rows('Events', 'onclose') + rows('Internal props', 'internalEnd') + rows('Tests', 'tests/Probe.test.ts');
		expect(propDifferences(probe(props, text))).toEqual([]);
	});

	it('fails with the component and the prop when Props has one that the README does not', () => {
		const dir = probe('\t\tlabel: string;\n\t\thint?: string;', rows('Props', 'label'));
		expect(propDifferences(dir)).toEqual(['Probe: `hint` is in Props and not in its README']);
	});

	it('fails with the component and the prop when the README has one that Props does not', () => {
		const dir = probe('\t\tlabel: string;', rows('Props', 'label') + rows('Events', 'onclose'));
		expect(propDifferences(dir)).toEqual(['Probe: `onclose` is in its README and not in Props']);
	});

	it('fails when the README names a prop twice', () => {
		const dir = probe('\t\tlabel: string;', rows('Props', 'label') + rows('Snippets', 'label'));
		expect(propDifferences(dir)).toEqual(['Probe: `label` is in its README more than once']);
	});
});
