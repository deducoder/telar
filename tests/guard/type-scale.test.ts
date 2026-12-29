import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const css = readFileSync(file('../../styles/telar.css'), 'utf8');

type Style = { name: string; family: string; fontSize: string; lineHeight: string; fontWeight: number; desktop?: string };
const type: { interface: Style[]; data: Style[] } = JSON.parse(readFileSync(file('../../tokens/tokens.json'), 'utf8')).type;
const scale = type.interface;

/** A style as the `font` of a rule writes it, `title 400 28px/36px`, the title of a screen with the size of a computer too. */
const styles = new Set(
	scale.flatMap((one) => {
		const sizes = [`${one.fontSize}/${one.lineHeight}`, ...(one.desktop ? [one.desktop.replace(/\d+/g, '$&px')] : [])];
		// Any text of the interface may stand out in 500 with no other size; a title in serif has one weight
		return sizes.flatMap((size) => (one.family === 'font-title' ? [`title 400 ${size}`] : [`text 400 ${size}`, `text 500 ${size}`]));
	})
);
const sizes = new Set([...styles].map((one) => one.split(' ')[2].split('/')[0]));
const lines = new Set([...styles].map((one) => one.split(' ')[2].split('/')[1]));

/** What is drawn out of the nine, each with its reason. A text that could use one of them is never here. */
const APART: [selector: string, value: string, reason: string][] = [
	['.t-sidenav-id b', 'title 400 20px/26px', 'the brand'],
	['.t-topbar-brand', 'title 400 24px/32px', 'the brand'],
	['.t-foot .brand', 'title 400 24px/32px', 'the brand'],
	['.t-avatar--large', '40px', 'the initials of 120 are a drawing, as the brand'],
	['.t-tabbar:has(>a:nth-of-type(5)) a', '12px', 'five places in a screen under 360'],
	['.t-tabbar:has(>a:nth-of-type(5)) a', '16px', 'five places in a screen under 360'],
	['.t-avatar', 'text 500 16px/1', 'the line only centers the initials in their circle'],
	['.t-steps-line>small', 'text 400 13px/24px', 'the line only centers the count on the name beside it'],
	['.t-times-col>span', 'text 400 13px/32px', 'the line only centers the name of a column in its room'],
	['.t-times-rows>*', 'text 400 16px/44px', 'the line only centers a time in its row'],
	['.t-cal-week>span', 'text 400 13px/32px', 'the line only centers a day in its room'],
	['.t-select>select.t-input', '50px', 'the line only centers the value in its field'],
	['.t-select--compact>select', '42px', 'the line only centers the value in its field'],
	['.t-badge:not(.t-badge--compact)', '24px', 'the line only centers a status in its badge']
];

/** What the manual draws out of the nine and of the two scales of a page that is read, each with its reason. */
const APART_MANUAL: typeof APART = [
	['.aa', '48px', 'the specimen of a family is a drawing of its letters'],
	['.aa', '56px', 'the specimen of a family is a drawing of its letters']
];
const tableHead = type.data.find((one) => one.name === 'table-head')!;

/** Every declaration of the type of a text, with the rule it is in; a rule inside another, as in `@media`, by its own selector. */
function declared(code: string): { selector: string; property: string; value: string }[] {
	const found: { selector: string; property: string; value: string }[] = [];
	const open: string[] = [];
	for (const [, text, end] of code.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/((?:"[^"]*"|\([^()]*(?:\([^()]*\)[^()]*)*\)|[^{};"(])*)([{};]|$)/g)) {
		if (end === '{') open.push(text.trim());
		else {
			const [, property, value] = /^\s*(font|font-size|font-weight|line-height)\s*:\s*([\s\S]+?)\s*$/.exec(text) ?? [];
			if (property) found.push({ selector: open.at(-1) ?? '', property, value: value.replace(/\s*!important$/, '') });
			if (end === '}') open.pop();
		}
	}
	return found;
}

/** What a declaration sets, as the list of styles writes it; nothing when it sets no text of its own: the code, what it inherits and the spaces drawn with no size. */
function drawn({ property, value }: { property: string; value: string }): string | undefined {
	if (value === 'inherit' || (property === 'font-size' && value === '0')) return undefined;
	if (property !== 'font') return value;
	if (/var\(--font-mono[^)]*\)$/.test(value)) return undefined;
	const [, weight, size, family] = /^(\d+) (\S+) var\(--font-(title|text)\)$/.exec(value) ?? [];
	return family ? `${family} ${weight} ${size}` : value;
}

const inScale = (property: string, value: string): boolean => (({ font: styles, 'font-size': sizes, 'line-height': lines, 'font-weight': new Set(['400', '500']) }) as Record<string, Set<string>>)[property].has(value);
const apart = (selector: string, value: string, list = APART) => list.find((one) => selector.includes(one[0]) && one[1] === value);

/** The declarations out of the scale, each as `selector { property: value }`. */
const outside = (code: string): string[] =>
	declared(code).flatMap((one) => {
		const value = drawn(one);
		return value === undefined || inScale(one.property, value) || apart(one.selector, value) ? [] : [`${one.selector} { ${one.property}: ${one.value} }`];
	});

/** In the manual, a serif is a headline or a text that is read, which the editorial scale sets, and the head of a table has its own style. */
const inManual = (value: string) => /^title 400 /.test(value) || value === `text ${tableHead.fontWeight} ${tableHead.fontSize}/${tableHead.lineHeight}`;

/** The styles a page of the manual or of the galleries writes: the ones of its sheet, with their rules, and the ones on an element, with the name of the file. */
const written = (path: string): string => {
	const code = readFileSync(file(path), 'utf8');
	const sheet = path.endsWith('.css') ? code : [...code.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(([, text]) => text).join('');
	const inline = [...code.matchAll(/\sstyle="([^"]*)"/g)].map(([, text]) => `${text.replace(/\{[^}]*\}/g, '0')};`).join('');
	return `${sheet}style{${inline}}`;
};
const manual = ['../playground/', '../browser/scenarios/'].flatMap((folder) =>
	readdirSync(file(folder), { recursive: true, encoding: 'utf8' }).filter((one) => /\.(svelte|css)$/.test(one)).map((one) => `${folder}${one}`)
);

describe('the text of the components', () => {
	it('is in one of the nine styles in every rule of telar.css', () => {
		expect(outside(css)).toEqual([]);
	});

	it('is in one of the nine styles where a component writes its own', () => {
		const files = readdirSync(file('../../components/'), { recursive: true, encoding: 'utf8' }).filter((one) => /\.(svelte|ts|js|css)$/.test(one) && !/\.test\.|[\\/]tests[\\/]/.test(one));
		expect(files.length).toBeGreaterThan(0);
		const wrong = files.flatMap((one) => {
			const code = readFileSync(file(`../../components/${one}`), 'utf8');
			const written = [...code.matchAll(/(?<![\w-])(?:font|font-size|font-weight|line-height)\s*:[^;"'`}]+/g)].map(([text]) => text);
			return outside(`${one}{${written.join(';')}}`);
		});
		expect(wrong).toEqual([]);
	});

	it('names the rule that leaves the scale: another size, another line, a weight of 600 and a serif where it does not go', () => {
		expect(outside('.a{font:400 14px/20px var(--font-text)}@media (min-width:1px){.b{color:red;font-size:17px}}.c{font-weight:600}.d{font:400 16px/22px var(--font-text)}.e{font:400 18px/26px var(--font-title)}.f{line-height:20px}')).toEqual([
			'.a { font: 400 14px/20px var(--font-text) }',
			'.b { font-size: 17px }',
			'.c { font-weight: 600 }',
			'.d { font: 400 16px/22px var(--font-text) }',
			'.e { font: 400 18px/26px var(--font-title) }',
			'.f { line-height: 20px }'
		]);
		expect(outside('.a{font:500 13px/18px var(--font-text)}.b{font:400 13px/22px var(--font-mono)}.c{font:inherit;font-size:0}')).toEqual([]);
	});

	it('keeps no exception that nothing uses', () => {
		const used = declared(css).map((one) => apart(one.selector, drawn(one) ?? ''));
		expect(APART.filter((one) => !used.includes(one)).map(([selector, value]) => `${selector}: ${value}`)).toEqual([]);
	});
});

describe('the text of the manual', () => {
	const outsideManual = (code: string): string[] =>
		declared(code).flatMap((one) => {
			const value = drawn(one);
			return value === undefined || inScale(one.property, value) || inManual(value) || apart(one.selector, value, APART_MANUAL) ? [] : [`${one.selector} { ${one.property}: ${one.value} }`];
		});

	it('is in one of the nine styles, or in the scales of a page that is read, in every page, gallery and scenario', () => {
		expect(manual.length).toBeGreaterThan(100);
		expect(manual.flatMap((path) => outsideManual(written(path)).map((one) => `${path}: ${one}`))).toEqual([]);
	});

	it('loads the weights the tokens list and no other', () => {
		const weights: { serif: (number | string)[]; sans: number[]; mono: number[] } = JSON.parse(readFileSync(file('../../tokens/tokens.json'), 'utf8')).type.families.weights;
		for (const path of ['../browser/index.html', '../visual/fonts.ts'])
			expect([...readFileSync(file(path), 'utf8').matchAll(/IBM\+Plex\+(\w+):wght@([\d;]+)/g)].map(([, name, list]) => `${name} ${list}`), path).toEqual([`Mono ${weights.mono.join(';')}`, `Sans ${weights.sans.join(';')}`]);
	});

	it('names what leaves them, and lets a headline, the head of a table and the code be', () => {
		expect(outsideManual('.a{font:400 14px/20px var(--font-text)}.b{font:500 18px/24px var(--font-title)}.c{font-size:12px}style{font:400 17px/26px var(--font-text);font-weight:600}')).toEqual([
			'.a { font: 400 14px/20px var(--font-text) }',
			'.b { font: 500 18px/24px var(--font-title) }',
			'.c { font-size: 12px }',
			'style { font: 400 17px/26px var(--font-text) }',
			'style { font-weight: 600 }'
		]);
		expect(outsideManual('.a{font:400 30px/38px var(--font-title)}th{font:500 14px/20px var(--font-text)}code{font:400 13px/18px var(--font-mono, monospace)}')).toEqual([]);
	});

	it('keeps no exception that nothing uses', () => {
		const used = manual.flatMap((path) => declared(written(path)).map((one) => apart(one.selector, drawn(one) ?? '', APART_MANUAL)));
		expect(APART_MANUAL.filter((one) => !used.includes(one)).map(([selector, value]) => `${selector}: ${value}`)).toEqual([]);
	});
});
