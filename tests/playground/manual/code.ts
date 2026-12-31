/** The code of one example (a state of a piece), as a product would write it: the Svelte of the example and the name of its file. */
export interface Example {
	/** The file a product would save it in (`Segmented.svelte`). */
	file: string;
	/** What it is, in words: `Componente OptionGroup` or `Solo clases`. */
	kind: string;
	/** The Svelte of the example: its imports from `@deducoder/telar/components/…`, what it declares, and its markup. */
	svelte: string;
	/** Whether the Svelte is more than markup (it has a script), so the HTML it draws is another version of it and not the same text. */
	scripted: boolean;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (text: string) => new Set(text.match(/[A-Za-z_$][\w$]*/g) ?? []);

/** Removes the indentation every line shares and turns each tab into two spaces, the indentation of the Svelte of a product. */
function dedent(text: string): string {
	const lines = text.replace(/^\n+|\s+$/g, '').split('\n');
	const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => /^\t*/.exec(line)![0].length));
	return lines.map((line) => line.slice(Math.min(indent, /^\t*/.exec(line)![0].length)).replace(/^\t+/, (tabs) => '  '.repeat(tabs.length)).replace(/\s+$/, '')).join('\n');
}

/** The statements of the script of a piece that goes with its markup (not the one of its module), each with what it declares. */
function statements(script: string): { text: string; declares: string[]; import?: { name: string; types?: string; from: string }; svelte?: string[] }[] {
	const body = script.split('\n').map((line) => line.replace(/^\t/, ''));
	const found: string[][] = [];
	for (const line of body) {
		if (/^(import|const|let|var|function|async|type|interface|export)\b/.test(line)) found.push([line]);
		else if (found.length) found[found.length - 1].push(line);
	}
	return found.map((lines) => {
		const text = lines.join('\n').replace(/\s+$/, '');
		const imported = /^import\s+(\w+)(?:, \{ ((?:type \w+(?:, )?)+) \})?\s+from\s+'([^']+)'/.exec(text);
		const fromSvelte = /^import\s+\{ ([^}]+) \}\s+from\s+'svelte'/.exec(text);
		if (fromSvelte) return { text, declares: fromSvelte[1].split(', ').map((name) => name.replace('type ', '')), svelte: fromSvelte[1].split(', ') };
		if (imported) return { text, declares: [imported[1]], import: { name: imported[1], types: imported[2], from: imported[3] } };
		const named = /^(?:const|let|var|function|async function|type|interface)\s+(\w+)/.exec(text);
		return { text, declares: named ? [named[1]] : [] };
	});
}

/** `Off focus` is `OffFocus.svelte`. */
const fileOf = (state: string) => `${state.replace(/[^A-Za-z0-9]+(.)?/g, (_, next: string | undefined) => (next ?? '').toUpperCase()).replace(/^./, (first) => first.toUpperCase())}.svelte`;

/**
 * The example of a state, read from the file of its piece: the markup between its `<State>` tags, as written, and the
 * lines of the script of the piece that this markup uses (the imports of the components, rewritten to the path a product
 * imports them by, and what the markup refers to: `let on = $state(false)`). Nothing is typed twice: when the piece
 * changes, its example changes with it.
 */
export function exampleOf(source: string, state: string): Example | undefined {
	const markup = new RegExp(`<State name="${escape(state)}">([\\s\\S]*?)</State>`).exec(source)?.[1];
	if (markup === undefined) return undefined;
	return build(source, dedent(markup), fileOf(state));
}

/** The example a demo file of a page is: its script and its markup, which is the code to paste in a product as it is. */
export function exampleOfDemo(source: string, file: string): Example {
	const markup = source.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
	return build(source, dedent(markup), file);
}

function build(source: string, body: string, file: string): Example {
	const script = /<script lang="ts">([\s\S]*?)<\/script>/.exec(source.replace(/<script lang="ts" module>[\s\S]*?<\/script>/, ''))?.[1] ?? '';
	const all = statements(script).filter((one) => !/\$props\(\)/.test(one.text) && !(one.import && !/\/components\/([A-Za-z]+)\/\1\.svelte$/.test(one.import.from)));

	// What the markup uses, and what that uses in turn
	const used = new Set<string>();
	// The name of an attribute is not what it takes: `bind:value={amount}` uses `amount`
	let reach = words(body.replace(/[\w:-]+=(?=["'{])/g, ''));
	for (let again = true; again; ) {
		again = false;
		for (const one of all) {
			if (used.has(one.text) || !one.declares.some((name) => reach.has(name))) continue;
			used.add(one.text);
			if (!one.svelte) reach = new Set([...reach, ...words(one.text)]);
			again = true;
		}
	}
	const kept = all.filter((one) => used.has(one.text));
	/** The types of a component that the example names, in its same line. */
	const typesOf = (types = '') => types.split(', ').filter((one) => reach.has(one.replace('type ', ''))).join(', ');
	const imports = kept.filter((one) => one.import).map((one) => `import ${[one.import!.name, typesOf(one.import!.types)].filter(Boolean).join(', ').replace(/, (.*)/, ', { $1 }')} from '@deducoder/telar/components/${/([A-Za-z]+\.svelte)$/.exec(one.import!.from)![1]}';`);
	// Of what comes from Svelte, only what the example uses
	const own = kept.flatMap((one) => one.svelte ?? []).filter((name) => reach.has(name.replace('type ', '')));
	if (own.length) imports.unshift(`import { ${own.join(', ')} } from 'svelte';`);
	const code = kept.filter((one) => !one.import && !one.svelte).map((one) => dedent(one.text));
	const lines = [...imports, ...(imports.length && code.length ? [''] : []), ...code.flatMap((text) => text.split('\n'))];
	const typed = /\$state<|^(?:const|let) \w+: |\bas\s+\w|:\s*(string|number|boolean|HTML\w*|Record|Array|null|File|\w*Event)\b/m.test(code.join('\n'));
	const svelte = lines.length ? `<script${typed ? ' lang="ts"' : ''}>\n${lines.map((line) => (line ? `  ${line}` : '')).join('\n')}\n</script>\n\n${body}` : body;
	const component = kept.find((one) => one.import && new RegExp(`<${one.import.name}\\b`).test(body))?.import?.name;
	return { file, kind: component ? `Componente ${component}` : 'Solo clases', svelte, scripted: lines.length > 0 };
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

function attributes(element: Element): string {
	return [...element.attributes]
		.map(({ name, value }) => {
			if (name === 'class') value = value.split(/\s+/).filter((one) => one && !one.startsWith('svelte-')).join(' ');
			if (name === 'class' && !value) return '';
			return value === '' ? ` ${name}` : ` ${name}="${value.replace(/"/g, '&quot;')}"`;
		})
		.join('');
}

function render(node: Node, depth: number): string[] {
	const pad = '  '.repeat(depth);
	if (node.nodeType === 3) return node.textContent!.trim() ? [pad + node.textContent!.trim().replace(/\s+/g, ' ')] : [];
	if (node.nodeType !== 1) return [];
	const element = node as Element;
	// What the manual draws around an example (the status bar of a phone) is not the example's
	if (element.hasAttribute('data-chrome')) return [];
	const tag = element.tagName.toLowerCase();
	const open = `<${tag}${attributes(element)}>`;
	if (VOID.has(tag)) return [pad + open];
	const children = [...element.childNodes].filter((child) => child.nodeType === 1 || (child.nodeType === 3 && child.textContent!.trim()));
	if (children.every((child) => child.nodeType === 3)) return [`${pad}${open}${children.map((child) => child.textContent!.trim().replace(/\s+/g, ' ')).join(' ')}</${tag}>`];
	// Text next to elements stays in its line: the whitespace between them means something
	if (children.some((child) => child.nodeType === 3)) return [pad + element.outerHTML.replace(/ class="(svelte-[\w-]+)?"/g, '').replace(/ class="([^"]*)"/g, (_, value: string) => ` class="${value.split(/\s+/).filter((one) => !one.startsWith('svelte-')).join(' ')}"`)];
	return [pad + open, ...children.flatMap((child) => render(child, depth + 1)), `${pad}</${tag}>`];
}

/** The HTML an example draws, as it is on the page now: its elements indented, without the comments and the classes Svelte adds. */
export function htmlOf(container: Element): string {
	return [...container.childNodes].flatMap((child) => render(child, 0)).join('\n');
}
