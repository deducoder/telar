// The props a product passes to the components of Telar, read from its Svelte with the compiler it already has. A prop that
// travels in `{...props}`, or through a component of its own that wraps the one of Telar, is not seen.

/** The name of the package as an import writes it: the one of npm, and `telar`, the one it had by tag of Git, which an alias can keep. */
export const PACKAGE = '(?:@deducoder/)?telar';
const COMPONENT = new RegExp(`^${PACKAGE}/components/(\\w+)\\.svelte$`);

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
		const component = COMPONENT.exec(node.source.value)?.[1];
		const local = node.specifiers.find((one) => one.type === 'ImportDefaultSpecifier')?.local.name;
		if (component && local) imported.set(local, component);
	});
	const lineOf = (node) => markup.slice(0, node.start).split('\n').length;
	return { ast, imported, lineOf };
}

/**
 * A file of code read with the same parser, as the script of a page with nothing else.
 * @param {string} source
 * @param {boolean} typed
 * @returns It throws when the file cannot be read.
 */
export const readCode = (source, typed) => readSvelte(`<script${typed ? ' lang="ts"' : ''}>${source.replace(/^#!/, '//').replaceAll('</script', '<\\/script')}\n</script>`);

/** What only adds a type to an expression, or parentheses to a type. */
const WRAPPED = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'TSTypeAssertion', 'TSParenthesizedType', 'ParenthesizedExpression']);

/**
 * The texts an expression can give, or a type can be: itself, either side of a condition or each one of a union. What it
 * only compares, or gives to a function, is not one.
 */
function textsOf(node) {
	if (node?.type === 'Literal') return typeof node.value === 'string' ? [node.value] : [];
	if (node?.type === 'TemplateLiteral') return node.expressions.length ? [] : [node.quasis[0].value.cooked];
	if (node?.type === 'TSLiteralType') return textsOf(node.literal);
	if (node?.type === 'TSUnionType') return node.types.flatMap(textsOf);
	if (WRAPPED.has(node?.type)) return textsOf(node.expression ?? node.typeAnnotation);
	if (node?.type === 'ConditionalExpression') return [...textsOf(node.consequent), ...textsOf(node.alternate)];
	if (node?.type === 'LogicalExpression') return [...textsOf(node.left), ...textsOf(node.right)];
	return [];
}

/** The texts written in the value of an attribute: `tone="ok"`, `tone={'ok'}` and `tone={done ? 'ok' : 'info'}`. */
const valuesOf = ({ value }) => (value === true || !value ? [] : [value].flat().flatMap((part) => (part.type === 'Text' ? [part.data] : textsOf(part.expression))));

/**
 * Each prop passed to a component of Telar, as `Component.prop` with its line, the texts it is given and the ones its `type` is given.
 * @param {Svelte} svelte
 * @returns {{ name: string, line: number, values?: string[], types?: string[] }[]}
 */
export function passedProps({ ast, imported, lineOf }) {
	const passed = [];
	walk(ast.fragment, (node) => {
		// `<svelte:component this={Sheet}>` names the component in an expression
		const local = node.type === 'Component' ? node.name : node.type === 'SvelteComponent' ? node.expression.name : undefined;
		if (!imported.has(local)) return;
		const component = imported.get(local);
		const type = node.attributes.find((one) => one.type === 'Attribute' && one.name === 'type');
		const types = type ? valuesOf(type) : [];
		for (const attribute of node.attributes) {
			if (attribute.type === 'Attribute' || attribute.type === 'BindDirective') passed.push({ name: `${component}.${attribute.name}`, line: lineOf(attribute), types, values: attribute.type === 'Attribute' ? valuesOf(attribute) : [] });
		}
		const content = node.fragment.nodes.find((child) => child.type !== 'SnippetBlock' && child.type !== 'Comment' && !(child.type === 'Text' && !child.data.trim()));
		if (content) passed.push({ name: `${component}.children`, line: lineOf(content) });
		for (const child of node.fragment.nodes) {
			if (child.type === 'SnippetBlock') passed.push({ name: `${component}.${child.expression.name}`, line: lineOf(child) });
		}
	});
	return passed;
}

const keyOf = ({ computed, key }) => (computed ? undefined : (key?.name ?? key?.value));

/**
 * The texts given to a field of each message: of an object with that field and a `text` of its own, or of its type. Nothing
 * in it says which component it is for.
 * @param {Svelte} svelte
 * @param {string} field
 * @returns {{ value: string, line: number }[]}
 */
export function messageValues({ ast, lineOf }, field) {
	const found = [];
	walk([ast.module, ast.instance, ast.fragment], (node) => {
		const parts = node.type === 'ObjectExpression' ? node.properties : node.type === 'TSTypeLiteral' ? node.members : node.type === 'TSInterfaceBody' ? node.body : [];
		const given = parts.find((one) => keyOf(one) === field);
		if (!given || !parts.some((one) => keyOf(one) === 'text')) return;
		const texts = textsOf(node.type === 'ObjectExpression' ? given.value : given.typeAnnotation?.typeAnnotation);
		for (const value of new Set(texts)) found.push({ value, line: lineOf(given) });
	});
	return found;
}

/** @typedef {Awaited<ReturnType<typeof readSvelte>>} Svelte */

/** The components of Telar that draw a field (`t-field`). */
const FIELDS = new Set(['Autocomplete', 'Checkbox', 'Choice', 'CodeInput', 'Days', 'Field', 'NumberPair', 'OptionGroup', 'Stepper']);

/** Whether a prop is given and is not off: `compact`, `{compact}` and `compact={small}`, but not `compact={false}`. */
const given = (node, name) => node.attributes.some((one) => one.name === name && one.value?.expression?.value !== false);

/** Whether a component of Telar draws a field here: a TextArea only does with a name, and without it the product wrote the field around; a Select does unless it is loose, which goes in a line. */
const drawsField = (component, node) => FIELDS.has(component) || (component === 'TextArea' && node.attributes.some((one) => one.name === 'label')) || (component === 'Select' && !given(node, 'compact'));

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
			// `<svelte:component this={Field}>` names the component in an expression
			const component = imported.get(node.type === 'Component' ? node.name : node.type === 'SvelteComponent' ? node.expression?.name : undefined);
			if (isElement(node) && classes(node).includes('t-field')) found.push({ name: 't-field', line: lineOf(node) });
			else if (drawsField(component, node)) found.push({ name: component, line: lineOf(node) });
		}
	});
	return found;
}
