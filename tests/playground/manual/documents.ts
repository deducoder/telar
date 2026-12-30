import type { Component } from 'svelte';
import type { ApiPart } from './api';
import type { Attempt } from './attempt';
import type Inset from './docs/Inset.svelte';
import type StateTable from './docs/StateTable.svelte';
import type TryIt from './docs/TryIt.svelte';
import type { Block, Docs } from './docs/types';

/** What draws an example and how to ask for the text of its file, which is the code it shows: it is asked for only when the code is opened, so a page costs one file per demo. */
export interface LoadedDemo {
	/** The page and the name of its file: `sheets/sheet`. */
	file: string;
	component: Component;
	source: () => Promise<string>;
}

/** The example a person tries, with its controls. */
export interface LoadedAttempt extends LoadedDemo {
	attempt: Attempt;
}

/** A page of components with the examples it names, by the name of their file. */
export interface LoadedDocs extends Docs {
	demos: Record<string, LoadedDemo>;
	/** The examples a person tries, by the name of their file. */
	attempts: Record<string, LoadedAttempt>;
	/** What draws those examples, their table of states and the box of the others, only in a page that has them. */
	trying?: { TryIt: typeof TryIt; StateTable: typeof StateTable; Inset: typeof Inset };
	/** The props, the snippets and the events of each component the page presents, by its name. */
	apis: Record<string, ApiPart[]>;
}

const data = import.meta.glob<{ docs: Docs }>('./docs/*.ts');
const components = import.meta.glob<{ default: Component }>('./docs/*/*.svelte');
const sources = import.meta.glob<string>('./docs/*/*.svelte', { query: '?raw', import: 'default' });
const controls = import.meta.glob<Attempt>('./docs/*/*.ts', { import: 'attempt' });
// What the README of each component says of its props, read on the server (`facts.ts`) and asked for only by the page that presents it
const readmes = import.meta.glob<ApiPart[]>('../../../components/*/README.md', { query: '?api', import: 'default' });

/** The files of examples a block draws. */
export const examplesOf = (block: Block): string[] => (block.type === 'demo' ? [block.id] : block.type === 'states' ? block.states.map((one) => one.id) : []);

/** Whether a page of the manual is written from its board (`docs/<name>.ts`); the pages of the boards still to come show the gallery of each piece. */
export const hasDocs = (path: string): boolean => `./docs/${path.split('/').pop()}.ts` in data;

/** The example of a file (`sheets/sheet`), or none when there is no such file. */
export async function demoOf(file: string): Promise<LoadedDemo | undefined> {
	const path = `./docs/${file}.svelte`;
	return path in components ? { file, component: (await components[path]()).default, source: sources[path] } : undefined;
}

/** The example to try of a file (`buttons/try-button`), with its controls and its table of states. */
export async function attemptOf(file: string): Promise<LoadedAttempt | undefined> {
	const load = controls[`./docs/${file}.ts`];
	const demo = await demoOf(file);
	return load && demo ? { ...demo, attempt: await load() } : undefined;
}

/** The page a board describes, with the demos it names loaded, or none when the board has no file of its own yet. */
export async function docsOf(path: string): Promise<LoadedDocs | undefined> {
	const name = path.split('/').pop()!;
	const load = data[`./docs/${name}.ts`];
	if (!load) return undefined;
	const { docs } = await load();
	const ids = docs.sections.flatMap((section) => section.blocks.flatMap(examplesOf));
	const tries = docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'try' || block.type === 'state-table' ? [block.id] : [])));
	const presented = docs.sections.flatMap((section) => section.components ?? []);
	const [demos, attempts, trying, apis] = await Promise.all([
		Promise.all(ids.map(async (id) => [id, (await demoOf(`${name}/${id}`))!] as const)).then(Object.fromEntries),
		Promise.all(tries.map(async (id) => [id, { ...(await demoOf(`${name}/${id}`))!, attempt: await controls[`./docs/${name}/${id}.ts`]() }] as const)).then(Object.fromEntries),
		tries.length ? Promise.all([import('./docs/TryIt.svelte'), import('./docs/StateTable.svelte'), import('./docs/Inset.svelte')]).then(([one, table, box]) => ({ TryIt: one.default, StateTable: table.default, Inset: box.default })) : undefined,
		Promise.all(presented.map(async (component) => [component, await readmes[`../../../components/${component}/README.md`]()] as const)).then(Object.fromEntries)
	]);
	return { ...docs, demos, attempts, trying, apis };
}
