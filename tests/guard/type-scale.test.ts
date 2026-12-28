import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const css = readFileSync(file('../../styles/telar.css'), 'utf8');

type Style = { name: string; family: string; fontSize: string; lineHeight: string; fontWeight: number; desktop?: string };
const scale: Style[] = JSON.parse(readFileSync(file('../../tokens/tokens.json'), 'utf8')).type.interface;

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
	if (value.endsWith('var(--font-mono)')) return undefined;
	const [, weight, size, family] = /^(\d+) (\S+) var\(--font-(title|text)\)$/.exec(value) ?? [];
	return family ? `${family} ${weight} ${size}` : value;
}

const inScale = (property: string, value: string): boolean => (({ font: styles, 'font-size': sizes, 'line-height': lines, 'font-weight': new Set(['400', '500']) }) as Record<string, Set<string>>)[property].has(value);
const apart = (selector: string, value: string) => APART.find((one) => selector.includes(one[0]) && one[1] === value);

/** The declarations out of the scale, each as `selector { property: value }`. */
const outside = (code: string): string[] =>
	declared(code).flatMap((one) => {
		const value = drawn(one);
		return value === undefined || inScale(one.property, value) || apart(one.selector, value) ? [] : [`${one.selector} { ${one.property}: ${one.value} }`];
	});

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
