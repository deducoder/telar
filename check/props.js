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
 * Each prop passed to a component of Telar, as `Component.prop` with its line.
 * @param {string} source
 * @returns {Promise<{ name: string, line: number }[]>} It throws when the file cannot be read as Svelte.
 */
export async function passedProps(source) {
	const { parse } = await import('svelte/compiler');
	// The styles are of no use here and may be in a language the compiler does not know; their lines stay, empty
	const markup = source.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g, (_, open, css, close) => open + css.replace(/[^\n]/g, '') + close);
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
	const passed = [];
	walk(ast.fragment, (node) => {
		if (node.type !== 'Component' || !imported.has(node.name)) return;
		const component = imported.get(node.name);
		for (const attribute of node.attributes) {
			if (attribute.type === 'Attribute' || attribute.type === 'BindDirective') passed.push({ name: `${component}.${attribute.name}`, line: lineOf(attribute) });
		}
		for (const child of node.fragment.nodes) {
			if (child.type === 'SnippetBlock') passed.push({ name: `${component}.${child.expression.name}`, line: lineOf(child) });
		}
	});
	return passed;
}
