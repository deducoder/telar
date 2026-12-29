import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'svelte/compiler';
import { componentSources } from './components';

/**
 * What a transition or an animation of Telar may change (12 Motion: only transform, opacity or a clip; never height, width,
 * padding, margin, gap, a grid or a position). Besides those, the colour, shadow and outline properties that give a control
 * its states (05 Interaction states), `visibility`, `display` and `overlay`, which only hold a faded layer in place until it has gone, the two
 * registered percentages `--t-l` and `--t-r`, which are the edges of the clip of an indicator, and the registered number
 * `--t-toast-fold`, which the pieces of a toast turn into their transforms so they move on one clock. `--t-slider-0` and
 * `--t-slider-1` do the same in a Slider: they are where its circles are, and become the translation of each circle and the clip of the bar.
 */
export const ALLOWED = [
	'transform',
	'translate',
	'scale',
	'rotate',
	'opacity',
	'clip-path',
	'visibility',
	'display',
	'overlay',
	'background-color',
	'color',
	'border-color',
	'box-shadow',
	'outline-color',
	'text-decoration-color',
	'--t-l',
	'--t-r',
	'--t-toast-fold',
	'--t-slider-0',
	'--t-slider-1'
];

/**
 * The only places Telar animates a size, each one decided on its own (12 Motion): the room of the fields a chosen option opens grows
 * and closes with its one grid row, in its own card or inside its group, and so does the room of the error of a switch in its line, so
 * what follows them in the page moves with them, as the families of motion of Telar decided. A loose Select is as wide as its value, and
 * goes from one width to the other when it changes: what is next to it would jump.
 */
export const EXCEPTIONS = [
	'styles/telar.css: .t-opens-fields transition grid-template-rows',
	'styles/telar.css: .t-opens:not(:has(>.t-choice input:checked))>.t-opens-fields transition grid-template-rows',
	'styles/telar.css: .t-line-error transition grid-template-rows',
	'styles/telar.css: .t-line-error.is-on transition grid-template-rows',
	'styles/telar.css: .t-line-fields transition grid-template-rows',
	'styles/telar.css: .t-line:not(:has(>input:checked))+.t-line-fields transition grid-template-rows',
	'components/Select/Select.svelte: animate width'
];

/** The same names as the keyframes of `Element.animate` write them: `clipPath`, `backgroundColor`; a custom property as it is. */
export const ALLOWED_KEYFRAME = ALLOWED.map((name) => (name.startsWith('--') ? name : name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())));

/** What Svelte's own transitions write: only `fly`, `fade` and `scale` stay within transform and opacity. */
const TRANSITIONS = ['fly', 'fade', 'scale'];
const NOT_PROPERTIES = ['offset', 'computedOffset', 'easing', 'composite'];

const TIME = /^[+-]?[\d.]+m?s$/;
const EASING = /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$|^(cubic-bezier|steps|linear)\(/;
const WIDE = ['inherit', 'initial', 'unset', 'revert', 'revert-layer'];

type Node = { type: string; start?: number; end?: number; [key: string]: unknown };

/** Splits at the `separator` that is not inside parentheses or quotes. */
function split(text: string, separator: RegExp): string[] {
	const parts: string[] = [];
	let depth = 0;
	let quote = '';
	let from = 0;
	for (let at = 0; at < text.length; at++) {
		const char = text[at];
		if (quote) {
			if (char === quote) quote = '';
		} else if (char === '"' || char === "'") quote = char;
		else if (char === '(') depth++;
		else if (char === ')') depth--;
		else if (depth === 0 && separator.test(char)) {
			parts.push(text.slice(from, at));
			from = at + 1;
		}
	}
	parts.push(text.slice(from));
	return parts.map((part) => part.trim()).filter(Boolean);
}

/** The properties a `transition` value names. A transition that names none changes `all`, which counts as every one. */
export function transitioned(value: string): string[] {
	const names: string[] = [];
	for (const one of split(value.replace(/!important/i, ''), /,/)) {
		const tokens = split(one, /\s/);
		if (tokens.length === 1 && (tokens[0] === 'none' || WIDE.includes(tokens[0]))) continue;
		const named = tokens.filter((token) => !TIME.test(token) && !EASING.test(token) && !/^(var|calc|env)\(/.test(token) && token !== 'allow-discrete' && token !== 'normal');
		names.push(...(named.length ? named : ['all']));
	}
	return names;
}

/** The properties a `transition-property` value names. */
function listed(value: string): string[] {
	return split(value.replace(/!important/i, ''), /,/).filter((name) => name !== 'none' && !WIDE.includes(name));
}

const isTransition = (property: string) => /^(-webkit-)?transition$/.test(property);
const isTransitionProperty = (property: string) => /^(-webkit-)?transition-property$/.test(property);

/** The declarations written in a string, like the inline style of an element. */
function declarations(text: string): [string, string][] {
	const found: [string, string][] = [];
	for (const one of split(text, /;/)) {
		const match = one.match(/^([a-zA-Z-]+)\s*:\s*([\s\S]*)$/);
		if (match) found.push([match[1].toLowerCase(), match[2]]);
	}
	return found;
}

/** What a declaration moves that is not allowed. */
function forbidden(property: string, value: string): string[] {
	const named = isTransition(property) ? transitioned(value) : isTransitionProperty(property) ? listed(value) : [];
	return named.filter((name) => !ALLOWED.includes(name)).map((name) => `transition ${name}`);
}

function walk(node: unknown, visit: (node: Node, parent?: Node) => boolean | void, parent?: Node): void {
	if (Array.isArray(node)) {
		for (const one of node) walk(one, visit, parent);
		return;
	}
	if (!node || typeof node !== 'object') return;
	const current = node as Node;
	if (typeof current.type === 'string' && visit(current, parent) === false) return;
	for (const [key, child] of Object.entries(current)) {
		if (key === 'loc' || key === 'metadata' || key === 'parent') continue;
		walk(child, visit, typeof current.type === 'string' ? current : parent);
	}
}

/** Whether a rule can reach an element that no class, id or attribute names: `*`, `a`, `.t-card>*`. */
function broad(rule: Node | undefined): boolean {
	const prelude = rule?.prelude as Node | undefined;
	if (!prelude) return true;
	const selectors = (prelude.children as Node[]) ?? [];
	return selectors.some((selector) => {
		const compounds = (selector.children as Node[]) ?? [];
		const last = compounds[compounds.length - 1];
		const parts = ((last?.selectors as Node[]) ?? []).filter((part) => part.type !== 'PseudoElementSelector');
		return !parts.some((part) => ['ClassSelector', 'IdSelector', 'AttributeSelector'].includes(part.type));
	});
}

/** Every transition and keyframe of a stylesheet that touches something other than what is allowed. */
function inStyle(css: unknown, source: string): string[] {
	const found: string[] = [];
	const where = (rule: Node | undefined) => (rule?.prelude ? source.slice((rule.prelude as Node).start!, (rule.prelude as Node).end!).replace(/\s+/g, ' ').trim() : '');
	const visit = (node: unknown, rule: Node | undefined, frames: string | undefined) => {
		if (Array.isArray(node)) return node.forEach((one) => visit(one, rule, frames));
		if (!node || typeof node !== 'object') return;
		const current = node as Node;
		if (current.type === 'Atrule' && current.name === 'keyframes') frames = String(current.prelude);
		if (current.type === 'Rule' && frames === undefined) rule = current;
		if (current.type === 'Declaration') {
			const property = String(current.property).toLowerCase();
			const value = String(current.value);
			if (frames !== undefined && !property.startsWith('animation') && !ALLOWED.includes(property)) found.push(`@keyframes ${frames} ${property}`);
			for (const one of forbidden(property, value)) found.push(`${where(rule)} ${one}`);
			// A duration alone gives a transition of all to every element it reaches that has none of its own.
			if (/^(-webkit-)?(transition|animation)-duration$/.test(property) && frames === undefined && broad(rule)) found.push(`${where(rule)} ${property} of every element`);
		}
		for (const [key, child] of Object.entries(current)) if (key !== 'loc') visit(child, rule, frames);
	};
	visit(css, undefined, undefined);
	return found;
}

/** The keys of an object literal; a key that is not written out cannot be read, so it counts as a property of its own. */
function keys(object: Node): string[] {
	const names: string[] = [];
	for (const property of (object.properties as Node[]) ?? []) {
		if (property.type !== 'Property') {
			names.push('(spread)');
			continue;
		}
		const key = property.key as Node;
		if (!property.computed && key.type === 'Identifier') names.push(String(key.name));
		else if (key.type === 'Literal' && typeof key.value === 'string') names.push(key.value);
		else names.push('(computed)');
	}
	return names.filter((name) => !NOT_PROPERTIES.includes(name));
}

/** The keyframes of an `animate` call: the properties its first argument names, followed through a variable of the file. */
function framed(argument: Node | undefined, program: unknown): string[] {
	if (!argument) return [];
	if (argument.type === 'ObjectExpression') return keys(argument);
	if (argument.type === 'ArrayExpression') return ((argument.elements as Node[]) ?? []).flatMap((one) => framed(one, program));
	if (argument.type === 'TSAsExpression' || argument.type === 'TSSatisfiesExpression') return framed(argument.expression as Node, program);
	if (argument.type === 'ConditionalExpression') return [...framed(argument.consequent as Node, program), ...framed(argument.alternate as Node, program)];
	if (argument.type === 'Identifier') {
		const name = String(argument.name);
		const found: string[] = [];
		let defined = false;
		walk(program, (node) => {
			if (node.type === 'VariableDeclarator' && (node.id as Node).name === name && node.init) {
				defined = true;
				found.push(...framed(node.init as Node, program));
			}
			if (node.type === 'CallExpression') {
				const callee = node.callee as Node;
				if (callee.type === 'MemberExpression' && (callee.object as Node).name === name && (callee.property as Node).name === 'push') {
					for (const one of (node.arguments as Node[]) ?? []) found.push(...framed(one, program));
				}
			}
		});
		return defined ? found : ['(unreadable)'];
	}
	return ['(unreadable)'];
}

/** Every string a script or a template writes that declares what changes over time, and every keyframe it animates. */
function inScript(ast: Node): string[] {
	const found: string[] = [];
	const program = [ast.module, ast.instance, ast.fragment];
	const strings = (node: Node): string | undefined => {
		if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
		if (node.type === 'TemplateLiteral') {
			const quasis = (node.quasis as Node[]).map((one) => String((one.value as { cooked?: string }).cooked ?? ''));
			return quasis.join('var(--x)');
		}
		return undefined;
	};
	const checkDeclarations = (text: string, all: boolean) => {
		for (const [property, value] of declarations(text)) {
			for (const one of forbidden(property, value)) found.push(`style ${one}`);
			if (all && !ALLOWED.includes(property)) found.push(`css ${property}`);
		}
	};
	const own = new Set<string>();
	// What the file imports from Svelte, by the name it uses: a transition is read by what it was imported as.
	const spaces = new Set<string>();
	const aliases = new Map<string, string>();
	walk(program, (node) => {
		if (node.type === 'ImportDeclaration' && ['svelte/transition', 'svelte/animate'].includes(String(node.source && (node.source as Node).value))) {
			for (const specifier of (node.specifiers as Node[]) ?? []) {
				if (specifier.type === 'ImportNamespaceSpecifier') spaces.add(String((specifier.local as Node).name));
				else aliases.set(String((specifier.local as Node).name), String((specifier.imported as Node).name ?? (specifier.imported as Node).value));
			}
		}
	});
	walk(program, (node) => {
		if (node.type === 'FunctionDeclaration' && node.id) own.add(String((node.id as Node).name));
		if (node.type === 'VariableDeclarator' && /Function/.test(String((node.init as Node | undefined)?.type)) && (node.id as Node).type === 'Identifier') own.add(String((node.id as Node).name));
	});
	const scan = (root: unknown, all: boolean) => {
		walk(root, (node) => {
			const text = strings(node);
			if (text !== undefined) checkDeclarations(text, all);
			if (node.type === 'ImportDeclaration' && ['svelte/transition', 'svelte/animate'].includes(String(node.source && (node.source as Node).value))) {
				for (const specifier of (node.specifiers as Node[]) ?? []) {
					if (specifier.type !== 'ImportSpecifier') continue;
					const name = String((specifier.imported as Node).name ?? (specifier.imported as Node).value);
					if (name !== 'flip' && !TRANSITIONS.includes(name)) found.push(`transition ${name}`);
				}
			}
			// A member of `import * as transitions` is read where it is used.
			if (node.type === 'MemberExpression' && (node.object as Node).type === 'Identifier' && spaces.has(String((node.object as Node).name))) {
				const name = String((node.property as Node).name ?? (node.property as Node).value);
				if (name !== 'flip' && !TRANSITIONS.includes(name)) found.push(`transition ${name}`);
			}
			// What is written to the style of a node by script.
			if (node.type === 'AssignmentExpression' && (node.left as Node).type === 'MemberExpression') {
				const left = node.left as Node;
				const target = left.object as Node;
				const name = String((left.property as Node).name ?? (left.property as Node).value);
				if (target.type === 'MemberExpression' && (target.property as Node).name === 'style') {
					const property = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
					if (isTransition(property) || isTransitionProperty(property)) {
						const written = strings(node.right as Node);
						if (written === undefined) found.push(`style ${property} (unreadable)`);
						else for (const one of forbidden(property, written)) found.push(`style ${one}`);
					}
				}
			}
			if (node.type === 'CallExpression') {
				const callee = node.callee as Node;
				const args = (node.arguments as Node[]) ?? [];
				if (callee.type === 'MemberExpression' && (callee.property as Node).name === 'setProperty') {
					const property = args[0] && strings(args[0]);
					if (property && (isTransition(property) || isTransitionProperty(property))) {
						const written = args[1] && strings(args[1]);
						if (written === undefined || written === '') found.push(`style ${property} (unreadable)`);
						else for (const one of forbidden(property, written)) found.push(`style ${one}`);
					}
				}
				if (callee.type === 'MemberExpression' && (callee.property as Node).name === 'animate') {
					for (const name of framed(args[0], program)) if (!ALLOWED_KEYFRAME.includes(name)) found.push(`animate ${name}`);
				}
			}
			if (node.type === 'NewExpression' && (node.callee as Node).name === 'KeyframeEffect') {
				for (const name of framed((node.arguments as Node[])?.[1], program)) if (!ALLOWED_KEYFRAME.includes(name)) found.push(`animate ${name}`);
			}
			if (node.type === 'Property' && !node.computed) {
				const name = (node.key as Node).name ?? (node.key as Node).value;
				// A transition of Svelte writes its steps in `css`, strings of declarations, and `tick` runs code nobody can read here.
				if (name === 'css' && typeof (node.value as Node).type === 'string' && /Function/.test((node.value as Node).type)) scan(node.value, true);
				if (name === 'tick') found.push('transition tick');
			}
			// One written in the component is read where it is written, in its `css` strings.
			if (node.type === 'TransitionDirective' && !aliases.has(String(node.name)) && !TRANSITIONS.includes(String(node.name)) && !own.has(String(node.name))) found.push(`transition ${node.name}`);
			if (node.type === 'StyleDirective' && /^(-webkit-)?transition(-property)?$/.test(String(node.name))) {
				const values: string[] = [];
				walk(node.value, (one) => {
					const text = strings(one);
					if (text !== undefined) values.push(text);
				});
				for (const value of values) for (const one of forbidden(String(node.name), value)) found.push(`style ${one}`);
			}
			if (node.type === 'Attribute' && Array.isArray(node.value)) {
				const joined = (node.value as Node[]).map((part) => (part.type === 'Text' ? String(part.data) : 'var(--x)')).join('');
				if (String(node.name) === 'style') checkDeclarations(joined, false);
			}
		});
	};
	scan(program, false);
	return found;
}

/** The words of a source that cannot be parsed are an error, never silence. */
function parseSource(source: string, file: string): Node {
	try {
		return parse(source, { modern: true }) as unknown as Node;
	} catch (error) {
		throw new Error(`${file} cannot be read to check its motion: ${(error as Error).message}`);
	}
}

/**
 * What Telar animates beyond transform, opacity and a clip, with the file and where it is written: every `transition`,
 * `transition-property` and `@keyframes` of the stylesheet and of the `<style>` of a component, and every style string,
 * `animate` call, Svelte transition and `css` step of the components. A transition that names no property changes them all.
 */
export function animatedLayout(root: string): string[] {
	const found: string[] = [];
	const add = (file: string, list: string[]) => found.push(...[...new Set(list)].map((one) => `${file}: ${one}`));
	const styles = readdirSync(join(root, 'styles')).filter((name) => name.endsWith('.css'));
	for (const name of styles) {
		const source = readFileSync(join(root, 'styles', name), 'utf8');
		const wrapped = `<style>${source}</style>`;
		add(`styles/${name}`, inStyle((parseSource(wrapped, name).css as Node).children, wrapped));
	}
	const components = componentSources(root).filter(({ name }) => /\.(svelte|ts)$/.test(name));
	for (const { name, path } of components) {
		const source = readFileSync(join(root, 'components', path), 'utf8');
		const ast = parseSource(name.endsWith('.svelte') ? source : `<script module lang="ts">${source}</script>`, name);
		const list = inScript(ast);
		if (ast.css) list.push(...inStyle((ast.css as Node).children, name.endsWith('.svelte') ? source : ''));
		add(`components/${path}`, list);
	}
	return found;
}
