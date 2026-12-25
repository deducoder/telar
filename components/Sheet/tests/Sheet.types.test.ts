import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { afterAll, describe, expect, it } from 'vitest';
import { scratchDir } from '../../../tests/guard/scratch';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const dir = scratchDir('sheettypes');
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** What TypeScript finds wrong in each set of props given to the Sheet that is published, by its place in the list. */
function wrong(props: string[]): number[] {
	const file = join(dir, 'props.ts');
	const head = [`import type { ComponentProps, Snippet } from 'svelte';`, `import Sheet from '${root}dist/svelte/Sheet/Sheet.svelte';`, 'declare const zone: Snippet;', 'declare function give(props: ComponentProps<typeof Sheet>): void;'];
	writeFileSync(file, [...head, ...props.map((one) => `give({ children: zone, ${one} });`)].join('\n'));
	const program = ts.createProgram([file], { module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, strict: true, noEmit: true, skipLibCheck: true, types: [], paths: { svelte: [`${root}node_modules/svelte`] } });
	return [...new Set(ts.getPreEmitDiagnostics(program).map((one) => (one.file && one.file.fileName === file ? one.file.getLineAndCharacterOfPosition(one.start!).line - head.length : -1)))];
}

describe('the props that a Sheet takes together', () => {
	it('takes its own head with a name, or a title and a close with what still works', () => {
		expect(wrong([`header: zone, label: 'Edit', footer: zone, beforeclose: () => false, busy: true, backLabel: 'Back'`, `title: 'Edit', closeLabel: 'Close', footer: zone`, `title: 'Edit', closeLabel: 'Close', subtitle: 'One', doneLabel: 'Save', dirty: true, onsubmit: () => {}`])).toEqual([]);
	});

	it('takes nothing of the head of Telar next to one of the product, nor a head with no name', () => {
		const old = [`title: 'Edit'`, `closeLabel: 'Close'`, `subtitle: 'One'`, `doneLabel: 'Save'`, `doneName: 'Save it'`, 'doneDisabled: true', 'onsubmit: () => {}', `formaction: '/save'`, `formmethod: 'post'`, `headAction: { icon: '', label: 'Share', onclick: () => {} }`, 'dirty: true', `discardTitle: 'a'`, `discardMessage: 'a'`, `discardLabel: 'a'`, `keepLabel: 'a'`];
		const all = [...old.map((one) => `header: zone, label: 'Edit', ${one}`), 'header: zone', `title: 'Edit'`];
		expect(wrong(all)).toEqual(all.map((_, at) => at));
	});
});
