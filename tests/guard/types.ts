import { fileURLToPath } from 'node:url';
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
