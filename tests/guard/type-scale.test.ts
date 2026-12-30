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

/** What is drawn out of the nine, each with its reason: the selector as it is written, one of the list of its rule, and all its rule gives. */
type Apart = [selector: string, value: string, reason: string];
/** The head of a screen in the form of a computer. */
const WIDE_HEAD = '.t-appbar:not(:where(.t-screen:not(.t-app)>.t-screen-body>.t-appbar))';
const APART: Apart[] = [
	['.t-sidenav-id b', 'title 400 20px/26px', 'the brand'],
	['.t-topbar-brand', 'title 400 24px/32px', 'the brand'],
	['.t-foot .brand', 'title 400 24px/32px', 'the brand'],
	['.t-avatar--large', '400 40px', 'the initials of 120 are a drawing, as the brand'],
	['.t-tabbar:has(>a:nth-of-type(5)) a', '12px/16px', 'five places in a screen under 360'],
	['.t-avatar', 'text 500 16px/1', 'the line only centers the initials in their circle'],
	['.t-steps-line>small', 'text 400 13px/24px', 'the line only centers the count on the name beside it'],
	['.t-times-col>span', 'text 400 13px/32px', 'the line only centers the name of a column in its room'],
	['.t-times-rows>*', 'text 400 16px/44px', 'the line only centers a time in its row'],
	['.t-cal-week>span', 'text 400 13px/32px', 'the line only centers a day in its room'],
	['.t-select>select.t-input', '/calc(var(--size-control) - 2px)', 'the line only centers the value in its field'],
	['.t-select.t-field--small>select.t-input', '/calc(var(--size-control) - 2px)', 'the line only centers the value in its field'],
	['.t-select--compact.t-field--small>select', '/calc(var(--size-control-bar) - 2px)', 'the line only centers the value in its field'],
	['.t-select--compact>select', '/calc(var(--size-control-bar) - 2px)', 'the line only centers the value in its field'],
	...['.t-btn--small', '.t-card-foot>.t-btn', '.t-card-foot>:where(.t-tipped)>.t-btn'].map((small): Apart => [small, 'text 400 14px/20px', 'what is small on a computer, 32 high']),
	...[':is(.t-affix,.t-select,.t-range).t-field--small .t-input', '.t-stepper--field.t-field--small input', '.t-range.t-field--small .t-stepper--field input'].map((small): Apart => [small, '14px/20px', 'what is small on a computer, 32 high: the family and the weight are the ones it has in the normal size']),
	...([
		['.t-field--small>:is(.pre,.suf)', 400],
		['.t-range.t-field--small .t-affix>:is(.pre,.suf)', 400],
		['.t-select--compact.t-field--small>select', 500]
	] as const).map(([small, weight]): Apart => [small, `text ${weight} 14px/20px`, 'what is small on a computer, 32 high']),
	[`${WIDE_HEAD} h1`, 'title 400 24px/32px', 'the head of a computer, the first one in its smaller size'],
	[`${WIDE_HEAD}>.t-appbar-title>.t-appbar-head+p`, 'text 400 14px/20px', 'the head of a computer, the first one in its smaller size'],
	[`${WIDE_HEAD} .t-appbar-acts .t-btn:where(:not(:is(.t-menu-wrap,.t-sheet,.t-dialog,.t-sidepanel) *))`, 'text 400 14px/20px', 'the head of a computer, the first one in its smaller size'],
	[`${WIDE_HEAD} .t-appbar-from`, 'text 400 14px/20px', 'the head of a computer, the first one in its smaller size'],
	[`${WIDE_HEAD}.t-appbar--back .t-appbar-now::before`, 'text 400 14px/20px', 'the head of a computer, the first one in its smaller size'],
	[`${WIDE_HEAD} .t-appbar-name`, 'text 500 14px/20px', 'the head of a computer, the first one in its smaller size']
]
/** What the manual draws out of the nine and of the two scales of a page that is read, each with its reason. */
const APART_MANUAL: Apart[] = [
	['.aa', '48px/56px', 'the specimen of a family is a drawing of its letters']
];
const tableHead = type.data.find((one) => one.name === 'table-head')!;

type Rule = { selector: string; said: { property: string; value: string }[] };
/** Every rule that says something of the type of a text, with all it says; a rule inside another, as in `@media`, by its own selector. */
function rules(code: string): Rule[] {
	const found: Rule[] = [];
	const open: Rule[] = [{ selector: '', said: [] }];
	for (const [, text, end] of code.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/((?:"[^"]*"|\([^()]*(?:\([^()]*(?:\([^()]*(?:\([^()]*\)[^()]*)*\)[^()]*)*\)[^()]*)*\)|[^{};"(])*)([{};]|$)/g)) {
		if (end === '{') open.push({ selector: text.trim(), said: [] });
		else {
			const [, property, value] = /^\s*(font|font-family|font-size|font-weight|line-height)\s*:\s*([\s\S]*?)\s*$/.exec(text) ?? [];
			if (property) open.at(-1)!.said.push({ property, value: value.replace(/\s*!important$/, '') });
			if (end === '}') found.push(open.pop()!);
		}
	}
	return [...found, ...open].filter((one) => one.said.length);
}

type Text = { family?: string; weight?: string; size?: string; line?: string };
/** The text a rule draws, with what it says of it and nothing else: a later declaration changes what a `font` gave. */
function drawn({ said }: Rule): Text {
	const text: Text = {};
	const voice = (value: string) => /^var\(--font-(title|text|mono)\b/.exec(value)?.[1] ?? value;
	for (const { property, value } of said) {
		if (value === 'inherit') continue;
		if (property === 'font') {
			const [, weight, size, line, family] = /^(\d+) ([^\s/]+)(?:\/(\S+))? (.+)$/.exec(value) ?? [];
			Object.assign(text, family ? { family: voice(family), weight, size, line } : { size: value });
		} else if (property === 'font-family') text.family = voice(value);
		else text[({ 'font-size': 'size', 'line-height': 'line', 'font-weight': 'weight' } as const)[property as 'font-size']] = value;
	}
	return text;
}
/** That text in one line, `text 400 16px/24px`, with only what the rule gives. */
const said = ({ family, weight, size, line }: Text) => [family, weight, line ? `${size ?? ''}/${line}` : size].filter(Boolean).join(' ');

/** Whether one of the styles draws all a rule gives of a text: the size with its line and its voice, never each one apart. */
const inScale = ({ family, weight, size, line }: Text, list: Iterable<string> = styles) =>
	[...list].some((one) => {
		const [voice, heavy, height, row] = one.split(/[ /]/);
		return [[family, voice], [weight, heavy], [size, height], [line, row]].every(([given, own]) => given === undefined || given === own);
	});

/** The selectors of a rule, one by one. */
const each = (selector: string) => (selector.match(/(?:"[^"]*"|\([^()]*(?:\([^()]*(?:\([^()]*(?:\([^()]*\)[^()]*)*\)[^()]*)*\)[^()]*)*\)|[^,"(])+/g) ?? ['']).map((one) => one.trim());
const apart = (selector: string, text: Text, list: Apart[]) => list.find((one) => one[0] === selector && one[1] === said(text));

/** The rules out of the scale, each as `selector { all it gives }`. */
const outside = (code: string, list = APART, also: (text: Text) => boolean = () => false): string[] =>
	rules(code).flatMap((rule) => {
		const text = drawn(rule);
		// The code has a size of its own and one that hides the spaces draws nothing; the weight counts for all
		const { family, weight, size, line } = text;
		const drawnApart = family === 'mono' || size === '0' || (!size && !line);
		const seen: Text = drawnApart ? { weight } : text;
		const heavy = seen.weight !== undefined && !['400', '500'].includes(seen.weight);
		if (!heavy && (inScale(seen) || also(seen))) return [];
		return each(rule.selector).filter((one) => !apart(one, text, list)).map((one) => `${one} { ${said(text)} }`);
	});

/** The styles a page of the manual or of the galleries writes: the ones of its sheet, with their rules, and the ones on an element, with the name of the file. */
const written = (path: string): string => {
	const code = readFileSync(file(path), 'utf8');
	const sheet = path.endsWith('.css') ? code : [...code.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(([, text]) => text).join('');
	const inline = [...code.matchAll(/\sstyle="([^"]*)"/g)].map(([, text]) => `${text.replace(/\{[^}]*\}/g, '0')};`).join('');
	return `${sheet}style{${inline}}`;
};
/** In the manual, a serif is a headline or a text that is read, which the editorial scale sets, and the head of a table has its own style. */
const outsideManual = (code: string): string[] => outside(code, APART_MANUAL, (text) => (text.family === 'title' && (text.weight ?? '400') === '400') || inScale(text, [`text ${tableHead.fontWeight} ${tableHead.fontSize}/${tableHead.lineHeight}`]));

/** What a component writes of the type of a text, out of telar.css: in a sheet or a `style`, in a property of Svelte or of the element, and in the attribute of a drawing. One that is worked out as it runs has no measure to read. */
const inComponent = (name: string, code: string): string => {
	const text = code.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<=^|\s)\/\/.*$/gm, '');
	const kebab = (property: string) => property.replace(/[A-Z]/g, (one) => `-${one.toLowerCase()}`);
	const alone = (property: string, value: string) => `${name}{${kebab(property)}:${/^\s*["'`]?([^"'`{}$]+)["'`]?\s*$/.exec(value)?.[1] ?? 'unread'}}`;
	return [
		...text.split(/["'`{}]/).map((chunk) => `${name}{${[...chunk.matchAll(/(?<![\w-])(font|font-family|font-size|font-weight|line-height)\s*:\s*([^;]*)/g)].map(([, property, value]) => `${property}:${value.trim() || 'unread'}`).join(';')}}`),
		...[...text.matchAll(/(?<![\w-])style:(font|font-size|font-weight|line-height)\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\}|[^\s>]+)/g)].map(([, property, value]) => alone(property, value)),
		...[...text.matchAll(/\bstyle\.(font|fontSize|fontWeight|lineHeight)\s*=(?!=)\s*([^;\n]+)/g)].map(([, property, value]) => alone(property, value)),
		...[...text.matchAll(/setProperty\(\s*["'`](font|font-size|font-weight|line-height)["'`]\s*,\s*([^,)]+)/g)].map(([, property, value]) => alone(property, value)),
		...[...text.matchAll(/(?<![\w:.-])(font-size|font-weight)\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\})/g)].map(([, property, value]) => alone(property, value))
	].join('');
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
			return outside(inComponent(one, readFileSync(file(`../../components/${one}`), 'utf8')));
		});
		expect(wrong).toEqual([]);
	});

	it('names the rule that leaves the scale: another size, another line, a weight of 600 and a serif where it does not go', () => {
		expect(outside('.a{font:400 14px/20px var(--font-text)}@media (min-width:1px){.b{color:red;font-size:17px}}.c{font-weight:600}.d{font:400 16px/22px var(--font-text)}.e{font:400 18px/26px var(--font-title)}.f{line-height:20px}')).toEqual([
			'.a { text 400 14px/20px }',
			'.b { 17px }',
			'.c { 600 }',
			'.d { text 400 16px/22px }',
			'.e { title 400 18px/26px }',
			'.f { /20px }'
		]);
		expect(outside('.a{font:500 13px/18px var(--font-text)}.b{font:400 13px/22px var(--font-mono)}.c{font:inherit;font-size:0}')).toEqual([]);
	});

	it('reads the size with its line and its voice, and a weight of 600 in the code too', () => {
		expect(outside('.a{font-size:18px;line-height:18px}.b{font:400 16px/24px var(--font-text);font-size:18px}.c{font-family:var(--font-text);font-size:28px}.d{font-family:var(--font-title);font-size:13px;line-height:18px}.e{font:600 13px/18px var(--font-mono)}.f{font:500 28px/36px var(--font-text)}')).toEqual([
			'.a { 18px/18px }',
			'.b { text 400 18px/24px }',
			'.c { text 28px }',
			'.d { title 13px/18px }',
			'.e { mono 600 13px/18px }',
			'.f { text 500 28px/36px }'
		]);
		expect(outside('.a{font-size:18px;line-height:26px}.b{font-family:var(--font-title);font-size:28px}.c{font:400 13px/20px var(--font-mono)}.d{font-family:var(--font-text)}')).toEqual([]);
	});

	it('lets out only the selector of an exception, whole and with all it gives', () => {
		expect(outside('.t-avatar{font:500 16px/1 var(--font-text)}.t-avatar-name b{font:500 16px/1 var(--font-text)}.t-avatar,.other{font:500 16px/1 var(--font-text)}.t-avatar{font:400 16px/1 var(--font-text)}')).toEqual([
			'.t-avatar-name b { text 500 16px/1 }',
			'.other { text 500 16px/1 }',
			'.t-avatar { text 400 16px/1 }'
		]);
	});

	it('reads every form a component has of giving a size, and one with no measure to read', () => {
		const read = (code: string) => outside(inComponent('X', code));
		expect(read('<b style:font-size="17px">')).toEqual(['X { 17px }']);
		expect(read('<b style:font-size={`${size}px`}>')).toEqual(['X { unread }']);
		expect(read('<b style="color:red;font-size:18px;line-height:18px">')).toEqual(['X { 18px/18px }']);
		expect(read('<b style="font-size:{size}px">')).toEqual(['X { unread }']);
		expect(read("node.style.fontSize = '17px';")).toEqual(['X { 17px }']);
		expect(read("node.style.setProperty('font-size', '17px');")).toEqual(['X { 17px }']);
		expect(read('<text x="1" font-size="11">')).toEqual(['X { 11 }']);
		expect(read('<style>b{font-size:17px}</style>')).toEqual(['X { 17px }']);
		expect(read('<b style:font-size="16px" class="font-size"><text font-size="13px">')).toEqual([]);
	});

	it('keeps no exception that nothing uses', () => {
		const used = rules(css).flatMap((one) => each(one.selector).map((selector) => apart(selector, drawn(one), APART)));
		expect(APART.filter((one) => !used.includes(one)).map(([selector, value]) => `${selector}: ${value}`)).toEqual([]);
	});
});

describe('the text of the manual', () => {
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
			'.a { text 400 14px/20px }',
			'.b { title 500 18px/24px }',
			'.c { 12px }',
			'style { text 600 17px/26px }'
		]);
		expect(outsideManual('.a{font:400 30px/38px var(--font-title)}th{font:500 14px/20px var(--font-text)}code{font:400 13px/18px var(--font-mono, monospace)}')).toEqual([]);
	});

	it('keeps no exception that nothing uses', () => {
		const used = manual.flatMap((path) => rules(written(path)).flatMap((one) => each(one.selector).map((selector) => apart(selector, drawn(one), APART_MANUAL))));
		expect(APART_MANUAL.filter((one) => !used.includes(one)).map(([selector, value]) => `${selector}: ${value}`)).toEqual([]);
	});
});
