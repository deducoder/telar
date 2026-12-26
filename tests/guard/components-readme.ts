import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile, parse } from 'svelte/compiler';
import { components } from './components';
import type { Deprecated } from './deprecation';
import { sectionsOf } from './readme-sections';

interface Node {
	type: string;
	start: number;
	end: number;
	[key: string]: unknown;
}

function walk(node: unknown, visit: (node: Node) => void): void {
	if (Array.isArray(node)) return node.forEach((one) => walk(one, visit));
	if (!node || typeof node !== 'object') return;
	if (typeof (node as Node).type === 'string') visit(node as Node);
	Object.values(node).forEach((one) => walk(one, visit));
}

/** The members of the `interface Props` of a component, and whether the product may leave each one out. */
export function declaredProps(source: string): { name: string; optional: boolean; type: string }[] {
	const ast = parse(source, { modern: true }) as unknown as { instance: unknown };
	const props: { name: string; optional: boolean; type: string }[] = [];
	walk(ast.instance, (node) => {
		if (node.type !== 'TSInterfaceDeclaration' || (node.id as Node & { name: string }).name !== 'Props') return;
		for (const member of (node.body as Node & { body: Node[] }).body) {
			const key = member.key as Node & { name?: string; value?: string };
			const annotation = member.typeAnnotation as Node | undefined;
			props.push({ name: key.name ?? String(key.value), optional: Boolean(member.optional), type: annotation ? source.slice(annotation.start, annotation.end).replace(/^:\s*/, '').replace(/\s+/g, ' ') : '' });
		}
	});
	return props;
}

/** The form of the README of a component: its sections, their order and the heads of their tables are read from here. */
export const TEMPLATE = '.github/COMPONENT_README_TEMPLATE.md';

const template = sectionsOf(readFileSync(fileURLToPath(new URL(`../../${TEMPLATE}`, import.meta.url)), 'utf8'));

/** The tables of a README that name props: between them, each prop of the component appears exactly once. */
export const PROP_SECTIONS = ['Props', 'Snippets', 'Events', 'Deprecated', 'Internal props'];

/** Every section a component README may have, in its order: how it is imported and used, its API, the pieces it is made of and its tests. */
const README_SECTIONS = template.map(({ heading }) => heading);

/** The most words, out of code, that `Use` says before its first subheading and under each one. */
const TOPIC_WORDS = 160;

/** The first line of the README of a component that leaves whole: what to use and the version that removes it. */
const LEAVES = /^\*\*Deprecated\.\*\* (?:Usa .+|Nada lo reemplaza)\. Se quita en v\d+\.\d+\.\d+\.$/;

const VERSION = /\bv?\d+\.\d+\.\d+\b/;

const SPANISH = /[áéíóúñü¿¡]|(?<!\p{L})(el|la|los|las|un|una|de|del|en|con|sin|por|para|que|y|o|al|se|su)(?!\p{L})/iu;

const linesOf = (text: string) => text.replace(/^```[\s\S]*?^```$/gm, '').split('\n');
const cellsOf = (line: string) => line.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim());
/** The rows of the tables of a section, without their heads. */
const rowsOf = (text: string) => linesOf(text).filter((line, at, all) => line.startsWith('|') && !/^\|-/.test(line) && !/^\|-/.test(all[at + 1] ?? '')).map(cellsOf);
const headsOf = (text: string) => linesOf(text).filter((line, at, all) => line.startsWith('|') && /^\|-/.test(all[at + 1] ?? ''));

/** Whether a cell says something besides that the prop is required or bound, or its type. */
const says = (cell: string) => !/^`[^`]*`$/.test(cell) && cell.replace(/(?<!\p{L})(obligatorio|opcional|enlazable)(?!\p{L})|[\s.,:;]/gu, '') !== '';

/** Whether the README of a component says in its first line that all of it leaves. */
export const leaves = (readme: string): boolean => LEAVES.test(readme.split('\n').find((line, at) => at > 0 && line !== '') ?? '');

/** The names a README says that leave, each with what to use and its version: the component by its first line, and the rows of `Deprecated`. */
export function leaving(component: string, readme: string): { name: string; text: string }[] {
	const whole = readme.split('\n').find((line) => LEAVES.test(line));
	const rows = rowsOf(sectionsOf(readme).find(({ heading }) => heading === 'Deprecated')?.text ?? '');
	return [...(whole ? [{ name: component, text: whole }] : []), ...rows.map((cells) => ({ name: `${component}.${cells[0].replaceAll('`', '').replace(/="(.*)"$/, '.$1')}`, text: cells.slice(1).join(' ') }))];
}

/** Where a README does not say of a deprecated name what its component does: the name, what replaces it and the version that removes it. */
export function untoldLeaving(component: string, readme: string, entries: Deprecated[]): string[] {
	const told = leaving(component, readme);
	return entries
		.filter(({ name }) => name.split('.')[0] === component)
		.flatMap(({ name, replacement, removedIn }) => {
			const row = told.find((one) => one.name === name);
			if (!row) return [`${name}: its README does not say that it leaves`];
			return [...[replacement ?? []].flat().map((one) => one.split('.').at(-1)!).filter((one) => !row.text.includes(one)).map((one) => `${name}: its README does not say to use \`${one}\``), ...(row.text.includes(`v${removedIn}`) ? [] : [`${name}: its README does not say that v${removedIn} removes it`])];
		});
}

/** What the README of a component does not follow of what each part says: its tables, its topics, what leaves and its first example. */
export function contentProblems(component: string, readme: string): string[] {
	const sections = sectionsOf(readme);
	const use = sections.find(({ heading }) => heading === 'Use')?.text;
	const topics = (use ?? '').split(/^### /m);
	const outside = [readme.split(/^## /m)[0].split('\n').filter((line) => !LEAVES.test(line)).join('\n'), ...sections.filter(({ heading }) => heading !== 'Deprecated').map(({ text }) => text)];
	const heads = (heading: string) => headsOf(template.find((one) => one.heading === heading)?.text ?? '');
	return [
		...sections.flatMap(({ heading, text }) => headsOf(text).filter((head) => heads(heading).length > 0 && !heads(heading).includes(head)).map((head) => `${component}: the head of ${heading} is \`${head}\``)),
		...sections.flatMap(({ heading, text }) => rowsOf(text).filter((cells) => heads(heading).length > 0 && (cells.length !== cellsOf(heads(heading)[0]).length || !(heading === 'Deprecated' ? cells.every(Boolean) : says(cells.at(-1)!)))).map((cells) => `${component}: the row ${cells[0]} of ${heading} has no description`)),
		...[...readme.matchAll(/^### (.+)$/gm)].filter(([, title]) => SPANISH.test(title)).map(([, title]) => `${component}: \`${title}\` is not in English`),
		...topics.map((topic) => ({ title: topics.indexOf(topic) ? topic.split('\n')[0] : 'Use', words: linesOf(topic).join(' ').split(/\s+/).filter(Boolean).length })).filter(({ words }) => words > TOPIC_WORDS).map(({ title, words }) => `${component}: \`${title}\` has ${words} words and ${TOPIC_WORDS} at most: it needs a subheading`),
		...outside.flatMap((text) => text.split('\n')).filter((line) => VERSION.test(line)).map((line) => `${component}: it names a version out of Deprecated: ${line.slice(0, 80)}`),
		...(/deprecad/i.test(readme) ? [`${component}: it says that something is deprecated in another form`] : []),
		...(use !== undefined && !leaves(readme) && !/^```svelte\n/.test(use) ? [`${component}: its Use does not start with an example`] : [])
	];
}

/** Where the examples of a README do not compile, or give a component of Telar a prop that it does not have or that leaves. */
export function exampleProblems(component: string, readme: string, pieces: Map<string, { source: string; readme: string }>): string[] {
	return [...readme.matchAll(/^```svelte\n([\s\S]*?)^```$/gm)].flatMap(([, code]) => {
		const own = /<script/.test(code);
		// What it binds is of the product, which the example does not declare
		const bound = [...new Set([...code.matchAll(/bind:([\w-]+)(?:=\{(\w+)\})?/g)].map(([, prop, name]) => name ?? prop))];
		const source = own ? code : `<script lang="ts">\n${bound.map((name) => `\tlet ${name} = $state();`).join('\n')}\n</script>\n${code}`;
		try {
			compile(source, { filename: 'Example.svelte' });
		} catch (error) {
			return [`${component}: an example does not compile: ${(error as Error).message.split('\n')[0]}`];
		}
		const problems: string[] = [];
		walk((parse(source, { modern: true }) as unknown as { fragment: unknown }).fragment, (node) => {
			const piece = node.type === 'Component' ? pieces.get(node.name as string) : undefined;
			if (!piece) return;
			const name = node.name as string;
			if (leaves(piece.readme)) problems.push(`${component}: an example uses \`${name}\`, that leaves`);
			const props = declaredProps(piece.source);
			const snippets = ((node.fragment as { nodes: Node[] }).nodes ?? []).filter((one) => one.type === 'SnippetBlock').map((one) => (one.expression as unknown as { name: string }).name);
			const given = [...(node.attributes as Node[]).filter((one) => typeof one.name === 'string' && one.name !== 'this').map((one) => ({ name: one.name as string, value: source.slice(one.start, one.end) })), ...snippets.map((one) => ({ name: one, value: '' }))];
			const gone = leaving(name, piece.readme).map((one) => one.name.slice(name.length + 1));
			for (const { name: prop, value } of given) {
				if (!props.some((one) => one.name === prop) && !/interface Props extends/.test(piece.source)) problems.push(`${component}: an example gives \`${name}\` the prop \`${prop}\`, that it does not have`);
				if (gone.includes(prop) || gone.includes(`${prop}.${value.match(/="([^"]*)"/)?.[1]}`)) problems.push(`${component}: an example gives \`${name}\` the prop \`${prop}\`, that leaves`);
			}
			const spread = (node.attributes as Node[]).some((one) => one.type === 'SpreadAttribute');
			const filled = (node.fragment as { nodes: Node[] }).nodes.some((one) => one.type !== 'Text' || String(one.data).trim() !== '');
			for (const { name: prop, optional } of props) if (!optional && !spread && !given.some((one) => one.name === prop) && !(prop === 'children' && filled)) problems.push(`${component}: an example does not give \`${name}\` its \`${prop}\``);
		});
		return problems;
	});
}

/** What a README tells of its component to who uses it: all of it but the pieces it is made of and its tests. */
export function told(readme: string): string {
	const inside = sectionsOf(readme).filter(({ heading }) => !['Internal pieces', 'Tests'].includes(heading));
	return [readme.split(/^## /m)[0], ...inside.map(({ heading, text }) => `## ${heading}\n\n${text}\n`)].join('\n');
}

/** What the README of a component has out of its form: a section it may not have or out of order, code out of `Import` and `Use`, or an `Import` that is not its public path. */
export function formProblems(component: string, readme: string): string[] {
	const sections = sectionsOf(readme);
	const headings = sections.map(({ heading }) => heading);
	const outside = [readme.split(/^## /m)[0], ...sections.filter(({ heading }) => !['Import', 'Use'].includes(heading)).map(({ text }) => text)];
	const shown = sections.find(({ heading }) => heading === 'Import');
	return [
		...headings.filter((heading) => !README_SECTIONS.includes(heading)).map((heading) => `${component}: \`${heading}\` is not a section of a README`),
		...(headings.join() === README_SECTIONS.filter((section) => headings.includes(section)).join() ? [] : [`${component}: its sections are not in order: ${headings.join(', ')}`]),
		...(headings.includes('Tests') ? [] : [`${component}: it does not say its tests`]),
		...(outside.some((text) => /^```/m.test(text)) ? [`${component}: it has code out of Import and Use`] : []),
		...(sections.some(({ heading, text }) => heading !== 'Use' && /^###/m.test(text)) ? [`${component}: it has a heading under a section other than Use`] : []),
		...(shown ? [] : [`${component}: it does not say how it is imported`]),
		...(shown && shown.text !== `\`\`\`js\nimport ${component} from "@deducoder/telar/components/${component}.svelte";\n\`\`\`` ? [`${component}: its Import is not its public path`] : [])
	];
}

/** Whether a README explains a prop: the cell of its row has a text that is not only that it is required or bound, or `Use` names it. A row with an empty cell does not. */
export function explains(readme: string, prop: string): boolean {
	const row = sectionsOf(readme)
		.filter(({ heading }) => PROP_SECTIONS.includes(heading))
		.flatMap(({ text }) => text.split('\n'))
		.find((line) => line.startsWith(`| \`${prop}\` |`));
	const cell = (row?.split(/(?<!\\)\|/).at(-2) ?? '').trim();
	const use = sectionsOf(readme).find(({ heading }) => heading === 'Use')?.text ?? '';
	return says(cell) || use.includes(`\`${prop}\``);
}

/** The first backticked name of every row or bullet under those `## <heading>`s of a README. */
export function listed(readme: string, headings: string[]): string[] {
	return readme
		.split(/^## /m)
		.filter((part) => headings.includes(part.slice(0, part.indexOf('\n'))))
		.flatMap((part) => [...part.matchAll(/^(?:\| |- )`([^`]+)`/gm)].map((found) => found[1]));
}

/** Where `interface Props` of a component and its README do not name the same props, with the component and the prop. */
export function propDifferences(root: string): string[] {
	return components(root).flatMap(({ name: component, path }) => {
		const file = join(root, 'components', path);
		const readme = join(file, '..', 'README.md');
		const declared = declaredProps(readFileSync(file, 'utf8')).map((prop) => prop.name);
		// `tone="ok"` in Deprecated is a value of a prop that stays, not a prop
		const documented = listed(existsSync(readme) ? readFileSync(readme, 'utf8') : '', PROP_SECTIONS).filter((name) => !name.includes('='));
		return [
			...declared.filter((prop) => !documented.includes(prop)).map((prop) => `${component}: \`${prop}\` is in Props and not in its README`),
			...documented.filter((prop) => !declared.includes(prop)).map((prop) => `${component}: \`${prop}\` is in its README and not in Props`),
			...[...new Set(documented.filter((prop, at) => documented.indexOf(prop) !== at))].map((prop) => `${component}: \`${prop}\` is in its README more than once`)
		];
	});
}
