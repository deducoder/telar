import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'svelte/compiler';
import { components } from './components';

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

/** The tables of a README that name props: between them, each prop of the component appears exactly once. */
export const PROP_SECTIONS = ['Props', 'Snippets', 'Events', 'Internal props'];

/** Every section a component README may have, in its order: how it is imported and used, its API, the pieces it is made of and its tests. */
const README_SECTIONS = ['Import', 'Use', ...PROP_SECTIONS, 'Internal pieces', 'Tests'];

/** The sections of a README, each with its heading and its text. */
function sectionsOf(readme: string): { heading: string; text: string }[] {
	return readme
		.split(/^## /m)
		.slice(1)
		.map((part) => ({ heading: part.slice(0, part.indexOf('\n')), text: part.slice(part.indexOf('\n') + 1).trim() }));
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
		...(/^###/m.test(readme) ? [`${component}: it has a heading under a section`] : []),
		...(shown ? [] : [`${component}: it does not say how it is imported`]),
		...(shown && shown.text !== `\`\`\`js\nimport ${component} from "telar/components/${component}.svelte";\n\`\`\`` ? [`${component}: its Import is not its public path`] : [])
	];
}

/** Whether a README explains a prop: the cell of its row has a text that is not only that it is required or bound, or `Use` names it. A row with an empty cell does not. */
export function explains(readme: string, prop: string): boolean {
	const row = sectionsOf(readme)
		.filter(({ heading }) => PROP_SECTIONS.includes(heading))
		.flatMap(({ text }) => text.split('\n'))
		.find((line) => line.startsWith(`| \`${prop}\` |`));
	const cell = (row?.split(/(?<!\\)\|/).at(-2) ?? '').trim();
	const signature = /^`[^`]*`$/.test(cell);
	const use = sectionsOf(readme).find(({ heading }) => heading === 'Use')?.text ?? '';
	return (!signature && cell.replace(/(?<!\p{L})(obligatorio|opcional|enlazable)(?!\p{L})|[\s.,:;]/gu, '') !== '') || use.includes(`\`${prop}\``);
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
		const documented = listed(existsSync(readme) ? readFileSync(readme, 'utf8') : '', PROP_SECTIONS);
		return [
			...declared.filter((prop) => !documented.includes(prop)).map((prop) => `${component}: \`${prop}\` is in Props and not in its README`),
			...documented.filter((prop) => !declared.includes(prop)).map((prop) => `${component}: \`${prop}\` is in its README and not in Props`),
			...[...new Set(documented.filter((prop, at) => documented.indexOf(prop) !== at))].map((prop) => `${component}: \`${prop}\` is in its README more than once`)
		];
	});
}
