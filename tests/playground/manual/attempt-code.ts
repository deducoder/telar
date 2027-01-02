import { codeSaid, type Props } from './attempt';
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
	// A text that the example only reads is written where it is read: it is no state of a product
	const read = taken.filter((name) => typeof props[name] === 'string' && !new RegExp(`bind:(?:${name}\\b|\\w+=\\{${name}\\})|\\b${name} = `).test(source.replace(TAKES, '')));
	// A name with no start is what a control gives to a piece inside, or does not: its attribute is there only when it is given
	const given = (TAKES.exec(source)?.[1] ?? '').split(', ').filter((name) => name && !name.includes(' = ') && !new RegExp(`bind:(?:${name}\\b|\\w+=\\{${name}\\})`).test(source));
	const handed = (markup: string) => given.reduce((text, name) => text.replace(new RegExp(` (\\w+)=\\{${name}\\}`, 'g'), (_, prop: string) => (props[name] === undefined ? '' : props[name] === true ? ` ${prop}` : ` ${prop}="${props[name]}"`)), markup);
	const said = (markup: string) => read.reduce((text, name) => text.replace(new RegExp(`(?<![=\\w])\\{${name}\\}`, 'g'), () => props[name]), markup);
	// A list that another piece takes too is the same `const`
	const shared = (_: string, name: string, prop: string) => (typeof props[prop] !== 'object' ? `${name}="${props[prop]}"` : name === prop ? `{${prop}}` : `${name}={${prop}}`);
	return said(handed(chosen(source))).replace(/([\w:-]+)=\{props\.(\w+)\}/g, shared).replace(/\{props\.(\w+)\}/g, (_, prop: string) => String(props[prop]));
}

/**
 * The code of an example that a person tries, from the same props it is drawn with: they are written where its file has `{...props}`, so the
 * piece and its code never say different things. `names` are the values written with a name, as the strokes of the icons; a list or an object
 * goes in a `const` of its own. What the file takes by name (`value`) is written as the state it is in a product, but for the `parts`: of those
 * only what they choose is written. `types` are the ones that a list needs, by its prop.
 */
export function codeOf(from: string, props: Props, names: Record<string, string> = {}, file: string, parts: string[] = [], types: Record<string, string> = {}): Example {
	const source = parts.length ? partOf(from, props, parts) : drawnNow(from, props);
	const named = new Map(Object.entries(names).map(([name, value]) => [value, name]));
	const used = new Set<string>();
	const written = (value: unknown, depth = 0): string => {
		if (typeof value === 'string') {
			const name = named.get(value);
			if (name) used.add(name);
			return name ?? quoted(value);
		}
		const own = codeSaid(value);
		if (own) {
			for (const name of named.values()) if (new RegExp(`\\b${name}\\b`).test(own)) used.add(name);
			return own;
		}
		const pad = '\t'.repeat(depth + 1);
		if (Array.isArray(value)) return value.length ? `[\n${value.map((one) => `${pad}\t${written(one, depth + 1)}`).join(',\n')}\n${pad}]` : '[]';
		if (value && typeof value === 'object') return `{ ${Object.entries(value).map(([key, one]) => `${key}: ${written(one, depth)}`).join(', ')} }`;
		return String(value);
	};

	const [, states = '', kinds = ''] = TAKES.exec(source)!;
	const typeOf = Object.fromEntries(kinds.split('; ').map((one) => one.split(/\?: /)));
	const state = states.split(', ').filter(Boolean).map((one) => one.split(' = ')).filter(([name]) => !parts.includes(name));
	const held = state.map(([name, start]) => `\tlet ${name} = $state<${typeOf[name]}>(${name in props ? written(props[name]) : start});`);

	const lists: string[] = [];
	const attributes = Object.entries(props).flatMap(([name, value]) => {
		if (value === undefined || parts.includes(name) || state.some(([one]) => one === name)) return [];
		if (value === true) return [name];
		if (typeof value === 'string' && !named.has(value) && !/["{]/.test(value)) return [`${name}="${value}"`];
		// An empty list goes in the tag: a `const` of its own would have no type
		if (typeof value === 'object' && value && !(Array.isArray(value) && !value.length)) {
			lists.push(`\tconst ${name}${types[name] ? `: ${types[name]}` : ''} = ${written(value)};`);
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
	const { markup, states: own } = asProduct(tagged, held);
	const script = [...strokes, ...lists, ...own].join('\n');
	// One with nothing to declare leaves no empty line where the props were taken
	const example = exampleOfDemo(script ? markup.replace(TAKES, () => script) : markup.replace(new RegExp(`\\n${TAKES.source.slice(1)}\\n`, 'm'), ''), file);
	// It is the example of the piece that takes the controls, whatever else is in it
	const tag = HOLE.exec(source)?.[2];
	return tag ? { ...example, kind: `Componente ${tag}` } : example;
}

/**
 * An example that takes a text and a number has a state for each (`value` and `amount`); a product has one, with the name of what it is bound
 * to: `bind:value={amount}` is `bind:value` when nothing else uses `value`.
 */
function asProduct(markup: string, states: string[]): { markup: string; states: string[] } {
	const of = (name: string) => states.findIndex((one) => one.startsWith(`\tlet ${name} =`));
	for (const [bound, prop, name] of [...markup.matchAll(/\bbind:(\w+)=\{(\w+)\}/g)]) {
		if (of(prop) < 0 || of(name) < 0 || new RegExp(`bind:${prop}\\b(?!=)|bind:\\w+=\\{${prop}\\}`).test(markup)) continue;
		const own = states[of(name)].replace(`let ${name}`, `let ${prop}`);
		states = states.map((one, at) => (at === of(prop) ? own : one)).filter((one) => !one.startsWith(`\tlet ${name} =`));
		markup = markup.replace(bound, `bind:${prop}`);
	}
	return { markup, states };
}

/**
 * The file of an example with only what its parts choose now: the branch of each `{#if inside === 'text'}`, the snippet of each
 * `header={head ? header : undefined}` that is on, and none that nothing draws. A part that is not given is as the file starts it.
 */
function partOf(source: string, props: Props, parts: string[]): string {
	const [, states] = TAKES.exec(source)!;
	const starts = Object.fromEntries(states.split(', ').map((one) => one.split(' = ')).map(([name, start]) => [name, start === 'true' ? true : start === 'false' ? false : start.replace(/^'|'$/g, '')]));
	const now = (name: string) => props[name] ?? starts[name];
	const holds = (test?: string) => {
		if (!test) return true;
		const [, name, value] = /^(\w+)(?: === '([^']*)')?$/.exec(test)!;
		return value === undefined ? !!now(name) : now(name) === value;
	};
	const about = parts.join('|');
	const drawn: string[] = [];
	/** The text with only the branch that is taken of each choice between parts, the ones inside another too. A choice the example makes by itself stays. */
	const branched = (text: string): string => {
		const start = new RegExp(`([\\n\\t]*)\\{#if ((?:${about})\\b[^}]*)\\}`).exec(text);
		if (!start) return text;
		const branches = [{ test: start[2] as string | undefined, from: start.index + start[0].length, to: 0 }];
		const marks = /\{#if [^}]*\}|\{:else(?: if ([^}]*))?\}|\{\/if\}/g;
		marks.lastIndex = branches[0].from;
		let end = text.length;
		for (let depth = 1, mark; depth && (mark = marks.exec(text)); ) {
			if (mark[0].startsWith('{#if')) depth++;
			else if (mark[0] === '{/if}') depth--;
			if (depth > 1 || mark[0].startsWith('{#if') || (depth === 1 && mark[0] === '{/if}')) continue;
			branches[branches.length - 1].to = mark.index;
			end = marks.lastIndex;
			if (depth) branches.push({ test: mark[1], from: end, to: 0 });
		}
		const taken = branches.find(({ test }) => holds(test));
		const inside = taken ? text.slice(taken.from, taken.to) : '';
		// A branch in lines of its own goes one step out, in the place of the block; one that draws nothing leaves no line
		const own = /^\n/.test(inside) ? inside.replace(/\n\t/g, '\n').replace(/\s+$/, '') : !taken && start[1].includes('\n') && text[end] === '\n' ? '' : `${start[1]}${inside}`;
		return branched(`${text.slice(0, start.index)}${own}${text.slice(end)}`);
	};
	const chosen = branched(source)
		.replace(new RegExp(` (\\w+)=\\{(${about}) \\? \\1 : undefined\\}`, 'g'), (_, snippet: string, part: string) => {
			if (now(part)) drawn.push(snippet);
			return '';
		});
	// A zone is written inside the tag, as a product writes it
	const zones: Record<string, string> = {};
	const alone = chosen.replace(/^\{#snippet (\w+)\(\)\}[\s\S]*?^\{\/snippet\}\n/gm, (all, name: string) => ((zones[name] = all), ''));
	return alone.replace(/^<\w+ [^\n]*\{\.\.\.props\}[^\n]*\n/m, (tag) => tag + drawn.map((name) => zones[name].replace(/^(?=.)/gm, '\t')).join(''));
}

const quoted = (text: string) => `'${text.replace(/[\\']/g, '\\$&')}'`;
