import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'svelte/compiler';
import { componentSources } from './components';

interface Node {
	type: string;
	start: number;
	end: number;
	[key: string]: unknown;
}

/** One prop of `interface Props`, as its component declares it. */
export interface Prop {
	name: string;
	type: string;
	optional: boolean;
	/** What `$props()` gives it when the product does not pass it, as written. */
	fallback?: string;
	bindable: boolean;
	/** Its doc comment, if it has one. */
	doc: string;
}

function walk(node: unknown, visit: (node: Node) => void): void {
	if (Array.isArray(node)) return node.forEach((one) => walk(one, visit));
	if (!node || typeof node !== 'object') return;
	if (typeof (node as Node).type === 'string') visit(node as Node);
	Object.values(node).forEach((one) => walk(one, visit));
}

/** The props of a component: the members of its `interface Props` with their defaults, and the types it takes from elsewhere. */
export function declaredProps(source: string): { props: Prop[]; inherits: string[] } {
	const ast = parse(source, { modern: true }) as unknown as { instance: unknown };
	const text = (node: Node) => source.slice(node.start, node.end);
	const props: Prop[] = [];
	const inherits: string[] = [];
	const fallbacks = new Map<string, { fallback?: string; bindable: boolean }>();
	walk(ast.instance, (node) => {
		if (node.type === 'TSInterfaceDeclaration' && (node.id as Node & { name: string }).name === 'Props') {
			inherits.push(...(((node.extends as Node[]) ?? []).map(text)));
			let from = (node.body as Node).start;
			for (const member of (node.body as Node & { body: Node[] }).body) {
				const key = member.key as Node & { name?: string; value?: string };
				const name = key.name ?? String(key.value);
				const annotation = (member.typeAnnotation as Node | undefined)?.typeAnnotation as Node | undefined;
				const doc = [...source.slice(from, member.start).matchAll(/\/\*\*([\s\S]*?)\*\//g)].map((found) => found[1].trim()).join(' ');
				const type = member.type === 'TSMethodSignature' ? text(member).replace(/^\w+\??/, '').replace(/;$/, '') : annotation ? text(annotation) : '';
				props.push({ name, type, optional: Boolean(member.optional), bindable: false, doc });
				from = member.end;
			}
		}
		const init = node.init as (Node & { callee?: Node & { name?: string } }) | undefined;
		if (node.type === 'VariableDeclarator' && init?.type === 'CallExpression' && init.callee?.name === '$props' && (node.id as Node).type === 'ObjectPattern') {
			for (const property of (node.id as Node & { properties: Node[] }).properties) {
				if (property.type !== 'Property') continue;
				const value = property.value as Node & { right?: Node & { callee?: Node & { name?: string }; arguments?: Node[] } };
				const right = value.type === 'AssignmentPattern' ? value.right : undefined;
				const bindable = right?.callee?.name === '$bindable';
				const given = bindable ? right!.arguments![0] : right;
				fallbacks.set((property.key as Node & { name: string }).name, { fallback: given && text(given), bindable });
			}
		}
	});
	return { props: props.map((prop) => ({ ...prop, ...fallbacks.get(prop.name) })), inherits };
}

/** The tables of a README that name props: between them, each prop of the component appears exactly once. */
export const PROP_SECTIONS = ['Props', 'Snippets', 'Events', 'Internal props'];

/** The first backticked name of every row of the tables of those sections. */
function documentedProps(readme: string): string[] {
	return readme
		.split(/^## /m)
		.filter((part) => PROP_SECTIONS.includes(part.slice(0, part.indexOf('\n'))))
		.flatMap((part) => [...part.matchAll(/^\| `([^`]+)`/gm)].map((found) => found[1]));
}

/** Where `interface Props` of a component and its README do not name the same props, with the component and the prop. */
export function propDifferences(root: string): string[] {
	return componentSources(root)
		.filter(({ name }) => name.endsWith('.svelte'))
		.flatMap(({ name, path }) => {
			const component = name.replace('.svelte', '');
			const file = join(root, 'components', path);
			const readme = join(file, '..', 'README.md');
			const declared = declaredProps(readFileSync(file, 'utf8')).props.map((prop) => prop.name);
			const documented = documentedProps(existsSync(readme) ? readFileSync(readme, 'utf8') : '');
			return [
				...declared.filter((prop) => !documented.includes(prop)).map((prop) => `${component}: \`${prop}\` is in Props and not in its README`),
				...documented.filter((prop) => !declared.includes(prop)).map((prop) => `${component}: \`${prop}\` is in its README and not in Props`),
				...[...new Set(documented.filter((prop, at) => documented.indexOf(prop) !== at))].map((prop) => `${component}: \`${prop}\` is in its README more than once`)
			];
		});
}
