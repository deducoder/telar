import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import ts from 'typescript';

const root = fileURLToPath(new URL('../../', import.meta.url));

/**
 * What the compiler says of each set of props given to `component`, against the types that are published in `dist/svelte`: its messages,
 * none when a product can write it. All the cases go in one program, which is what takes the time. A case can use `text`, a snippet, and
 * `call`, a function.
 */
export function typeErrors(component: string, cases: string[]): string[][] {
	const head = `import type { ComponentProps, Snippet } from 'svelte'; ${imported(component)} declare const text: Snippet; declare const call: () => void; type Props = ComponentProps<typeof ${component}>;`;
	return compiled(head, cases.map((one, at) => `export const case${at}: Props = ${one};`));
}

/**
 * What the compiler says of each code that a product copies, against the types that are published: the props each component of its markup
 * takes, what its script does with them, and what it uses without declaring it. A code comes as a product pastes it, whole.
 */
export function codeErrors(codes: string[]): string[][] {
	const read = codes.map((code) => ({ code, ast: parse(code, { modern: true }) }));
	const used = new Set<string>();
	// The types that a code imports with its component: `import FileUpload, { type FileItem } from …`
	const types = new Map(codes.flatMap((code) => [...code.matchAll(/import (\w+), \{ (type [^}]+) \} from/g)].flatMap(([, component, names]) => names.split(', ').map((name) => [name.replace('type ', ''), component] as const))));
	// What a code takes from Svelte itself: `import { tick } from 'svelte'`
	const own = new Set(codes.flatMap((code) => [...code.matchAll(/import \{ ([^}]+) \} from 'svelte'/g)].flatMap(([, names]) => names.split(', '))).filter((name) => !/^type (ComponentProps|Snippet)$/.test(name)));
	const cases = read.map(({ code, ast }, at) => {
		const source = (node: { start: number; end: number }) => code.slice(node.start, node.end);
		const pieces: string[] = [];
		const given = (value: any): string => {
			if (value === true) return 'true';
			if (!Array.isArray(value)) return source(value.expression);
			if (value.length === 1 && value[0].type !== 'Text') return given(value[0]);
			// A text, whole or with values in it: «Quitar {tag}»
			return value.map((one: any) => (one.type === 'Text' ? JSON.stringify(one.data) : `String(${source(one.expression)})`)).join(' + ');
		};
		// What is bound with two functions is what the first one gives, and the second takes any
		const bound = (value: any): string => (value.type === 'SequenceExpression' ? `(((get, set: (next: any) => unknown) => get()) as <T>(get: () => T, set: (next: any) => unknown) => T)(${value.expressions.map(source).join(', ')})` : source(value));
		walk(ast.fragment, (node, lists) => {
			if (node.type !== 'Component') return;
			used.add(node.name);
			const props = node.attributes.map((one: any) => (one.type === 'BindDirective' ? `${JSON.stringify(one.name)}: ${bound(one.expression)}` : one.type === 'SpreadAttribute' ? `...${source(one.expression)}` : `${JSON.stringify(one.name)}: ${given(one.value)}`));
			// A named snippet is the prop of its name; what else is inside is its content
			const inside = node.fragment.nodes.filter((one: any) => one.type !== 'Comment' && !(one.type === 'Text' && !one.data.trim()));
			for (const one of inside) if (one.type === 'SnippetBlock') props.push(`${JSON.stringify(one.expression.name)}: text`);
			if (inside.some((one: any) => one.type !== 'SnippetBlock')) props.push('children: text');
			// What each one of a list is, in the lists it is in
			const each = lists.filter((one) => one.context).map((one) => `for (const ${source(one.context)} of ${source(one.expression)})`);
			const places = lists.filter((one) => one.index).map((one) => `const ${one.index}: number = 0;`);
			// What a snippet is given, with the type it says: it may be in one, or hold a list
			const taken = lists.filter((one) => one.type === 'SnippetBlock' && one.parameters.length).map((one) => one.parameters.map(source).join(', '));
			pieces.push(`${taken.map((one) => `((${one}) => {`).join(' ')} ${each.join(' ')} { ${places.join(' ')} const piece: ComponentProps<typeof ${node.name}> = { ${props.join(', ')} }; } ${taken.map(() => '});').join(' ')}`);
		});
		const script = (ast.instance?.content.body ?? []).filter((one: any) => one.type !== 'ImportDeclaration').map((one: any) => source(one));
		// A snippet out of every piece is a value that its script and its markup give, as the fields of an option
		const loose = ast.fragment.nodes.filter((one: any) => one.type === 'SnippetBlock').map((one: any) => `const ${one.expression.name} = text;`);
		return `export function case${at}() { ${[...loose, ...script, ...pieces].join(' ')} }`.replace(/\s*\n\s*/g, ' ');
	});
	return compiled(`import type { ComponentProps, Snippet } from 'svelte'; ${own.size ? `import { ${[...own].join(', ')} } from 'svelte';` : ''} ${[...used].map(imported).join(' ')} ${[...types].map(([name, component]) => `import type { ${name} } from '../../dist/svelte/${component}/${component}.svelte';`).join(' ')} declare const text: Snippet; declare function $state<T>(): T | undefined; declare function $state<T>(value: T): T; declare function $derived<T>(value: T): T;`, cases);
}

/** Calls `visit` with each node of a markup, the ones inside others too, and each `{#each}` and snippet it is in. */
function walk(node: any, visit: (node: any, lists: any[]) => void, lists: any[] = []): void {
	if (!node || typeof node !== 'object') return;
	if (typeof node.type === 'string') visit(node, lists);
	const within = node.type === 'EachBlock' || node.type === 'SnippetBlock' ? [...lists, node] : lists;
	for (const inside of Object.values(node)) for (const one of Array.isArray(inside) ? inside : [inside]) walk(one, visit, within);
}

const imported = (component: string) => `import ${component} from '../../dist/svelte/${component}/${component}.svelte';`;

/**
 * Which of these names a component still takes, against the types that are published: `Card.end` is a prop of Card, and `Notice.tone.ok` the
 * value `ok` of its prop `tone`. What a Toast gets goes in its message, so a name of Toast is a field of it. A form of the props that says
 * `end?: never` does not take it.
 */
export function stillTaken(names: string[]): string[] {
	const components = [...new Set(names.map((name) => name.split('.')[0]))];
	const head = [
		`import type { ComponentProps } from 'svelte';`,
		...components.map(imported),
		`type Given<P, K extends PropertyKey> = P extends unknown ? (K extends keyof P ? Exclude<P[K], undefined> : never) : never;`,
		...components.map((one) => `type Of${one} = ${one === 'Toast' ? `NonNullable<ComponentProps<typeof Toast>['toast']>` : `ComponentProps<typeof ${one}>`};`)
	].join(' ');
	const found = compiled(
		head,
		names.map((name, at) => {
			const [component, prop, value] = name.split('.');
			const given = `Given<Of${component}, '${prop}'>`;
			return `export const case${at}: ${value === undefined ? `[${given}] extends [never] ? true : false` : `'${value}' extends ${given} ? false : true`} = true;`;
		})
	);
	return names.filter((_, at) => found[at].length);
}

/** What the compiler says of each line of a file of this folder, after the line `head`, where nothing can be wrong. */
function compiled(head: string, cases: string[]): string[][] {
	const file = `${root}tests/guard/types-of-telar.ts`;
	const source = [head, ...cases].join('\n');
	const options: ts.CompilerOptions = { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, strict: true, noEmit: true, skipLibCheck: true, types: [] };
	const host = ts.createCompilerHost(options);
	const { getSourceFile, fileExists } = host;
	host.fileExists = (path) => path === file || fileExists(path);
	host.getSourceFile = (path, ...rest) => (path === file ? ts.createSourceFile(path, source, ts.ScriptTarget.ES2022) : getSourceFile(path, ...rest));
	const program = ts.createProgram([file], options, host);
	const found: string[][] = cases.map(() => []);
	for (const one of program.getSemanticDiagnostics(program.getSourceFile(file))) {
		const line = one.file!.getLineAndCharacterOfPosition(one.start!).line;
		const message = ts.flattenDiagnosticMessageText(one.messageText, ' ');
		if (line === 0) throw new Error(`The types cannot be read: ${message}`);
		found[line - 1].push(message);
	}
	return found;
}
