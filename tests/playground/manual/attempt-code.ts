import type { Props } from './attempt';
import { exampleOfDemo, type Example } from './code';

/** The room of a tag in one line: past it, each attribute goes in its own. */
const WIDE = 72;

/** The line of the file that takes the props of the controls: what it names, if anything, is the state of the example, and `props` is the hole. */
const TAKES = /^\tlet \{ (?:(.*?), )?\.\.\.props \}: \{ (?:(.*?); )?\[prop: string\]: any \} = \$props\(\);$/m;
/** The tag with the hole, alone in its line: whole, or the start of one with something inside. */
const HOLE = /^(\t*)<(\w+) ([^\n]*)\{\.\.\.props\}([^\n]*?) ?(\/?)>$/m;

/** A part of an example drawn in two ways, by what the controls gave: `{#if props.decorative}`, `{#if begins}` or `{#if begins === 'symbol'}`. */
const WAYS = /^(\t*)\{#if (props\.)?(\w+)(?: === '([^']*)')?\}\n([^]*?)^\1\{:else\}\n([^]*?)^\1\{\/if\}$/gm;
/** The file with only the ways it is drawn now, and the values of the props where it reads them. What the example decides by itself stays. */
function drawnNow(source: string, props: Props): string {
	const taken = (TAKES.exec(source)?.[1] ?? '').split(', ').map((one) => one.split(' = ')[0]);
	const chosen = (markup: string): string =>
		markup.replace(WAYS, (_, pad: string, from: string | undefined, name: string, value: string | undefined, on: string, off: string) => {
			if (!from && !taken.includes(name)) return `${pad}{#if ${name}${value === undefined ? '' : ` === '${value}'`}}\n${chosen(on)}${pad}{:else}\n${chosen(off)}${pad}{/if}`;
			return chosen((value === undefined ? props[name] : props[name] === value) ? on : off).replace(/^\t/gm, '').trimEnd();
		});
	return chosen(source).replace(/=\{props\.(\w+)\}/g, (_, prop: string) => `="${props[prop]}"`).replace(/\{props\.(\w+)\}/g, (_, prop: string) => String(props[prop]));
}

/**
 * The code of an example that a person tries, from the same props it is drawn with: they are written where its file has `{...props}`, so the
 * piece and its code never say different things. `names` are the values written with a name, as the strokes of the icons; a list or an object
 * goes in a `const` of its own. What the file takes by name (`value`) is written as the state it is in a product.
 */
export function codeOf(from: string, props: Props, names: Record<string, string> = {}, file: string): Example {
	const source = drawnNow(from, props);
	const named = new Map(Object.entries(names).map(([name, value]) => [value, name]));
	const used = new Set<string>();
	const written = (value: unknown, depth = 0): string => {
		if (typeof value === 'string') {
			const name = named.get(value);
			if (name) used.add(name);
			return name ?? quoted(value);
		}
		const pad = '\t'.repeat(depth + 1);
		if (Array.isArray(value)) return value.length ? `[\n${value.map((one) => `${pad}\t${written(one, depth + 1)}`).join(',\n')}\n${pad}]` : '[]';
		if (value && typeof value === 'object') return `{ ${Object.entries(value).map(([key, one]) => `${key}: ${written(one, depth)}`).join(', ')} }`;
		return String(value);
	};

	const [, states = '', types = ''] = TAKES.exec(source)!;
	const typeOf = Object.fromEntries(types.split('; ').map((one) => one.split(/\?: /)));
	const state = states.split(', ').filter(Boolean).map((one) => one.split(' = '));
	const held = state.map(([name, start]) => `\tlet ${name} = $state<${typeOf[name]}>(${name in props ? written(props[name]) : start});`);

	const lists: string[] = [];
	const attributes = Object.entries(props).flatMap(([name, value]) => {
		if (value === undefined || state.some(([one]) => one === name)) return [];
		if (value === true) return [name];
		if (typeof value === 'string' && !named.has(value) && !/["{]/.test(value)) return [`${name}="${value}"`];
		// An empty list goes in the tag: a `const` of its own would have no type
		if (typeof value === 'object' && value && !(Array.isArray(value) && !value.length)) {
			lists.push(`\tconst ${name} = ${written(value)};`);
			return [`{${name}}`];
		}
		return [`${name}={${written(value)}}`];
	});
	const tagged = source.replace(HOLE, (_, pad: string, tag: string, before: string, after: string, whole: string) => {
		const own = (text: string) => text.match(/[\w:-]+="[^"]*"|[\w:-]+=\{[^}]*\}|\S+/g) ?? [];
		const all = [...own(before), ...attributes, ...own(after)];
		const end = whole ? ' />' : '>';
		const line = `${pad}<${[tag, ...all].join(' ')}${end}`;
		return line.length <= WIDE ? line : [`${pad}<${tag}`, ...all.map((one) => `${pad}\t${one}`), `${pad}${end.trim()}`].join('\n');
	});
	const strokes = Object.entries(names).filter(([name]) => used.has(name)).map(([name, value]) => `\tconst ${name} = ${quoted(value)};`);
	const script = [...strokes, ...lists, ...held].join('\n');
	// One with nothing to declare leaves no empty line where the props were taken
	return exampleOfDemo(script ? tagged.replace(TAKES, () => script) : tagged.replace(new RegExp(`\\n${TAKES.source.slice(1)}\\n`, 'm'), ''), file);
}

const quoted = (text: string) => `'${text.replace(/[\\']/g, '\\$&')}'`;
