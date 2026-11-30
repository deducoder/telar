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
