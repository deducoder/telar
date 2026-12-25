import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../../', import.meta.url));

/**
 * What the compiler says of each set of props given to `component`, against the types that are published in `dist/svelte`: its messages,
 * none when a product can write it. All the cases go in one program, which is what takes the time. A case can use `text`, a snippet, and
 * `call`, a function.
 */
export function typeErrors(component: string, cases: string[]): string[][] {
	const file = `${root}tests/guard/types-of-${component}.ts`;
	const head = `import type { ComponentProps, Snippet } from 'svelte'; import ${component} from '../../dist/svelte/${component}/${component}.svelte'; declare const text: Snippet; declare const call: () => void; type Props = ComponentProps<typeof ${component}>;`;
	const source = [head, ...cases.map((one, at) => `export const case${at}: Props = ${one};`)].join('\n');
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
		if (line === 0) throw new Error(`The types of ${component} cannot be read: ${message}`);
		found[line - 1].push(message);
	}
	return found;
}
