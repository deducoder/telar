// The props a product passes to the components of Telar, read from its Svelte with the compiler it already has. A prop that
// travels in `{...props}`, or through a component of its own that wraps the one of Telar, is not seen.

const PACKAGE = /^telar\/components\/(\w+)\.svelte$/;

function walk(node, visit) {
	if (Array.isArray(node)) for (const one of node) walk(one, visit);
	else if (node && typeof node === 'object') {
		if (typeof node.type === 'string') visit(node);
		for (const value of Object.values(node)) walk(value, visit);
	}
}

/**
 * A file read as Svelte: its tree, the line of a node and the name it gives to each component of Telar it imports. It is read
 * once and given to `passedProps` and `groupedFields`.
 * @param {string} source
 * @returns It throws when the file cannot be read as Svelte.
 */
export async function readSvelte(source) {
	const { parse } = await import('svelte/compiler');
	// The styles are of no use here and may be in a language the compiler does not know; their lines stay, empty
	// A comment or a script may name a style tag: they are matched first and kept as they are
	const markup = source.replace(/(<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g, (all, kept, open, css, close) => kept ?? open + css.replace(/[^\n]/g, '') + close);
	const ast = parse(markup, { modern: true });
	/** The name a file gives to each component of Telar it imports. */
	const imported = new Map();
	walk([ast.module, ast.instance], (node) => {
		if (node.type !== 'ImportDeclaration') return;
		const component = PACKAGE.exec(node.source.value)?.[1];
		const local = node.specifiers.find((one) => one.type === 'ImportDefaultSpecifier')?.local.name;
		if (component && local) imported.set(local, component);
	});
	const lineOf = (node) => markup.slice(0, node.start).split('\n').length;
	return { ast, imported, lineOf };
}

/**
 * Each prop passed to a component of Telar, as `Component.prop` with its line.
 * @param {Svelte} svelte
 * @returns {{ name: string, line: number }[]}
 */
export function passedProps({ ast, imported, lineOf }) {
	const passed = [];
	walk(ast.fragment, (node) => {
		// `<svelte:component this={Sheet}>` names the component in an expression
		const local = node.type === 'Component' ? node.name : node.type === 'SvelteComponent' ? node.expression.name : undefined;
		if (!imported.has(local)) return;
		const component = imported.get(local);
		for (const attribute of node.attributes) {
			if (attribute.type === 'Attribute' || attribute.type === 'BindDirective') passed.push({ name: `${component}.${attribute.name}`, line: lineOf(attribute) });
		}
		const content = node.fragment.nodes.find((child) => child.type !== 'SnippetBlock' && child.type !== 'Comment' && !(child.type === 'Text' && !child.data.trim()));
		if (content) passed.push({ name: `${component}.children`, line: lineOf(content) });
		for (const child of node.fragment.nodes) {
			if (child.type === 'SnippetBlock') passed.push({ name: `${component}.${child.expression.name}`, line: lineOf(child) });
		}
	});
	return passed;
}

/** @typedef {Awaited<ReturnType<typeof readSvelte>>} Svelte */

/** The components of Telar that draw a field (`t-field`). */
const FIELDS = new Set(['Days', 'MultiChoice', 'NumberPair', 'OneChoice', 'OptionGroup', 'PasswordField', 'Stepper']);

/** The words of the static part of a `class` attribute; what an expression gives is not known. */
function classes(node) {
	const value = node.attributes?.find((attribute) => attribute.type === 'Attribute' && attribute.name === 'class')?.value;
	if (!Array.isArray(value)) return [];
	return value.filter((part) => part.type === 'Text').flatMap((part) => part.data.split(/\s+/));
}

/** The blocks of Svelte: what they hold is a child of the element around them. A snippet is drawn where it is called, so it is not one. */
const BLOCKS = new Set(['IfBlock', 'EachBlock', 'KeyBlock', 'AwaitBlock']);

/** The children of a fragment, with the ones of its blocks in place of each block. */
function children(fragment) {
	return fragment.nodes.flatMap((node) =>
		BLOCKS.has(node.type) ? Object.values(node).filter((value) => value?.type === 'Fragment').flatMap(children) : [node]
	);
}

/**
 * Each field inside a group (`t-group`): an element with `t-field` or a component of Telar that draws one, as its class or
 * its component with its line. Only a child of the group counts, through the blocks of Svelte, as the style removed in
 * v0.11.0 painted it: an element or a component between them (a `Sheet`, a `t-card`) takes the field out of the group.
 * A group is a box for lines; a field is a box already and goes loose or in a `Card`.
 * @param {Svelte} svelte
 * @returns {{ name: string, line: number }[]}
 */
export function groupedFields({ ast, imported, lineOf }) {
	const isElement = (node) => node.type === 'RegularElement' || node.type === 'SvelteElement';
	const found = [];
	walk(ast.fragment, (group) => {
		if (!isElement(group) || !classes(group).includes('t-group')) return;
		for (const node of children(group.fragment)) {
			// `<svelte:component this={PasswordField}>` names the component in an expression
			const component = imported.get(node.type === 'Component' ? node.name : node.type === 'SvelteComponent' ? node.expression?.name : undefined);
			if (isElement(node) && classes(node).includes('t-field')) found.push({ name: 't-field', line: lineOf(node) });
			else if (FIELDS.has(component)) found.push({ name: component, line: lineOf(node) });
		}
	});
	return found;
}
