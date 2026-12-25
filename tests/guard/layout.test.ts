import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { components } from './components';
import { ENTRIES, componentsOutOfPlace, exportsOutsideEntries, helpersOutOfPlace, lowerDomainsUsingComponents, tokensUsingStyles, undefinedVariables, valuesWrittenByHand } from './layout';
import { readmes } from './readmes';
import { scratchDir } from './scratch';

const root = fileURLToPath(new URL('../../', import.meta.url));
const temporary: string[] = [];

function repository(files: Record<string, string>): string {
	const dir = scratchDir('layout');
	temporary.push(dir);
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('package manifest', () => {
	const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

	it('declares version 0.14.0', () => {
		expect(pkg.version).toBe('0.14.0');
	});

	it('exports only tokens.css, telar.css, the theme boot script and the Svelte components', () => {
		expect(Object.keys(pkg.exports ?? {}).sort()).toEqual([...ENTRIES].sort());
	});
});

describe('Drawer, which was never released, is not in Telar', () => {
	const read = (path: string) => readFileSync(join(root, path), 'utf8');

	it('has no piece, no build and no fixture', () => {
		for (const path of ['components/Drawer', 'dist/svelte/Drawer', 'tests/browser/fixtures/DrawerFixture.svelte']) expect(existsSync(join(root, path)), path).toBe(false);
	});

	it('has no class in the stylesheet or among the pieces, and no line in the CHANGELOG, the README of the repository, of a folder or of a component or the manual', () => {
		expect(read('styles/telar.css')).not.toMatch(/t-drawer/);
		expect(Object.keys(JSON.parse(read('styles/pieces.json'))).filter((name) => name.startsWith('t-drawer'))).toEqual([]);
		for (const path of ['CHANGELOG.md', ...readmes(root), 'tests/playground/manual/docs/on-this-page.ts', 'tests/playground/manual/ManualFrame.svelte', ...components(root).map(({ name }) => `components/${name}/README.md`)]) expect(read(path), path).not.toMatch(/\bDrawer\b/);
	});
});

describe('OnThisPage has no rail, which was never released', () => {
	const read = (path: string) => readFileSync(join(root, path), 'utf8');

	it('does not take it, in its source or in its build', () => {
		for (const path of ['components/OnThisPage/OnThisPage.svelte', 'dist/svelte/OnThisPage/OnThisPage.svelte.d.ts']) expect(read(path), path).not.toMatch(/^\s*rail\?:/m);
	});

	it('names it nowhere in the CHANGELOG, its README or the manual', () => {
		for (const [path, text] of [['CHANGELOG.md', read('CHANGELOG.md')], ['components/OnThisPage/README.md', read('components/OnThisPage/README.md')], ['docs/on-this-page.ts', read('tests/playground/manual/docs/on-this-page.ts')]]) expect(text, path).not.toMatch(/`rail`|<code>rail<\/code>/);
	});
});

describe('components/shared keeps what several components use', () => {
	it('holds every public helper, the ones for every component and every one that several files use, and no other', () => {
		expect(helpersOutOfPlace(root)).toEqual([]);
	});

	it('names the helper that is on the wrong side of shared', () => {
		const uses = (path: string) => `<script lang="ts">\n\timport { one } from '${path}';\n</script>\n`;
		const dir = repository({
			'components/A/A.svelte': uses('../both') + uses('../shared/alone'),
			'components/B/B.svelte': uses('../both.ts'),
			'components/both.ts': 'export const one = 1;\n',
			'components/shared/alone.ts': 'export const one = 1;\n',
			'components/hold.js': '',
			'components/deprecated.ts': '',
			'components/shared/deprecated.ts': ''
		});
		expect(helpersOutOfPlace(dir)).toEqual(['components/both.ts', 'components/deprecated.ts', 'components/hold.js', 'components/shared/alone.ts']);
	});
});

describe('each component has a folder of its own', () => {
	it('with its .svelte, its tests in tests/ and the helpers only it uses', () => {
		expect(componentsOutOfPlace(root)).toEqual([]);
	});

	it('names the file that is out of its folder', () => {
		const dir = repository({
			'components/A/A.svelte': "<script lang=\"ts\">\n\timport { one } from './own';\n\timport { two } from '../B/other';\n</script>\n",
			'components/A/own.ts': '',
			'components/A/tests/A.svelte.test.ts': '',
			'components/A/A.browser.test.ts': '',
			'components/A/Extra.svelte': '',
			'components/B/B.svelte': '',
			'components/B/other.ts': '',
			'components/C/c.ts': '',
			'components/Loose.svelte': '',
			'components/shared/tests/shared.test.ts': ''
		});
		expect(componentsOutOfPlace(dir)).toEqual(['components/A/A.browser.test.ts', 'components/A/Extra.svelte', 'components/B/other.ts', 'components/C/c.ts', 'components/Loose.svelte']);
	});
});

describe('tokens and styles never use components', () => {
	it('finds nothing in this repository', () => {
		expect(lowerDomainsUsingComponents(root)).toEqual([]);
	});

	it('names the file of tokens or styles that refers to components', () => {
		const dir = repository({ 'tokens/build.ts': "import './../components/Probe.svelte';\n", 'styles/telar.css': '.t-probe { color: red; }\n' });
		expect(lowerDomainsUsingComponents(dir)).toEqual(['tokens/build.ts']);
	});
});

describe('tokens never use styles', () => {
	it('finds nothing in this repository', () => {
		expect(tokensUsingStyles(root)).toEqual([]);
	});

	it('names a file of tokens/ that refers to styles/', () => {
		const dir = repository({
			'tokens/build.ts': "import '../styles/telar.css';\n",
			'tokens/tokens.json': '{}\n',
			'styles/telar.css': '',
		});
		expect(tokensUsingStyles(dir)).toEqual(['tokens/build.ts']);
	});

	it('names a file that refers to the styles folder without a trailing slash', () => {
		const dir = repository({
			'tokens/build.ts': "import entry from '../styles';\n",
			'styles/index.ts': '',
		});
		expect(tokensUsingStyles(dir)).toEqual(['tokens/build.ts']);
	});
});

describe('exports publish only the public entries', () => {
	it('finds nothing in this manifest', () => {
		const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
		expect(exportsOutsideEntries(pkg)).toEqual([]);
	});

	it('names an export that is not tokens.css or telar.css', () => {
		const exports = {
			'./tokens.css': './dist/tokens.css',
			'./telar.css': './styles/telar.css',
			'./extra.js': './tokens/build.js',
		};
		expect(exportsOutsideEntries({ exports })).toEqual(['./extra.js']);
	});
});

describe('styles never write a token value by hand', () => {
	const tokens = JSON.stringify({
		color: { accents: [{ name: 'anil', light: '#243E92', dark: '#a3b4f7' }] },
		type: { pairs: [{ name: 'sobria', title: '"IBM Plex Serif", Georgia, serif', text: '"IBM Plex Sans", system-ui, sans-serif' }] },
	});

	it('finds nothing in this repository', () => {
		expect(valuesWrittenByHand(root)).toEqual([]);
	});

	it('names a color of tokens.json written in a stylesheet', () => {
		const dir = repository({
			'tokens/tokens.json': tokens,
			'styles/telar.css': '.telar { color: #243e92; }\n',
		});
		expect(valuesWrittenByHand(dir)).toEqual(['styles/telar.css: #243e92']);
	});

	it('names a font family of a type pair written in a stylesheet', () => {
		const dir = repository({
			'tokens/tokens.json': tokens,
			'styles/telar.css': '.telar { font-family: "IBM Plex Serif", serif; }\n',
		});
		expect(valuesWrittenByHand(dir)).toEqual(['styles/telar.css: IBM Plex Serif']);
	});

	it('does not take a word that only contains a font family for that family', () => {
		const dir = repository({
			'tokens/tokens.json': JSON.stringify({ type: { pairs: [{ title: '"Inter", sans-serif', text: '"Inter", sans-serif' }] } }),
			'styles/telar.css': '/* Interaction states */\n.t-btn { color: var(--text); }\n',
		});
		expect(valuesWrittenByHand(dir)).toEqual([]);
	});

	it('accepts a stylesheet that only uses variables', () => {
		const dir = repository({
			'tokens/tokens.json': tokens,
			'styles/telar.css': '.telar { color: var(--accent); font-family: var(--font-title); }\n',
		});
		expect(valuesWrittenByHand(dir)).toEqual([]);
	});
});

describe('every variable that styles use is defined', () => {
	it('finds nothing in this repository', () => {
		expect(undefinedVariables(root)).toEqual([]);
	});

	it('names a variable that nobody defines', () => {
		const dir = repository({
			'dist/tokens.css': '.telar {\n  --text:#000;\n}\n',
			'styles/telar.css': '.t-btn { color: var(--text); background: var(--ghost); }\n',
		});
		expect(undefinedVariables(dir)).toEqual(['--ghost']);
	});

	it('accepts a variable that tokens.css or the stylesheet defines, or that has a fallback', () => {
		const dir = repository({
			'dist/tokens.css': '.telar {\n  --text:#000;\n}\n',
			'styles/telar.css': '.telar { --own: 1px; }\n.t-btn { color: var(--text); width: var(--own); order: var(--n, 4); }\n',
		});
		expect(undefinedVariables(dir)).toEqual([]);
	});

	it('accepts a variable registered with @property, which has its initial value', () => {
		const dir = repository({
			'dist/tokens.css': '.telar {}\n',
			'styles/telar.css': "@property --fold{syntax:'<number>';inherits:true;initial-value:0}\n.t-toast>i { scale: calc(1 - var(--fold)) 1; }\n",
		});
		expect(undefinedVariables(dir)).toEqual([]);
	});

	it('accepts the variables that the markup sets inline', () => {
		const dir = repository({
			'dist/tokens.css': '.telar {}\n',
			'styles/telar.css': '.t-tabbar-ind { width: calc(100% / var(--tabs)); transform: translateX(calc(var(--shown) * 100%)); }\n',
		});
		expect(undefinedVariables(dir)).toEqual([]);
	});
});
