import type { Component } from 'svelte';
import type { ApiPart } from './api';
import type { Docs } from './docs/types';

/** The demos of a page: what draws each one and how to ask for the text of its file, which is the code it shows: it is asked for only when the code is opened, so a page costs one file per demo. */
export interface LoadedDocs extends Docs {
	demos: Record<string, { component: Component; source: () => Promise<string> }>;
	/** The props, the snippets and the events of each component the page presents, by its name. */
	apis: Record<string, ApiPart[]>;
}

const data = import.meta.glob<{ docs: Docs }>('./docs/*.ts');
const components = import.meta.glob<{ default: Component }>('./docs/*/*.svelte');
const sources = import.meta.glob<string>('./docs/*/*.svelte', { query: '?raw', import: 'default' });
// What the README of each component says of its props, read on the server (`facts.ts`) and asked for only by the page that presents it
const readmes = import.meta.glob<ApiPart[]>('../../../components/*/README.md', { query: '?api', import: 'default' });

/** Whether a page of the manual is written from its board (`docs/<name>.ts`); the pages of the boards still to come show the gallery of each piece. */
export const hasDocs = (path: string): boolean => `./docs/${path.split('/').pop()}.ts` in data;

/** The page a board describes, with the demos it names loaded, or none when the board has no file of its own yet. */
export async function docsOf(path: string): Promise<LoadedDocs | undefined> {
	const name = path.split('/').pop()!;
	const load = data[`./docs/${name}.ts`];
	if (!load) return undefined;
	const { docs } = await load();
	const ids = docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : [])));
	const presented = docs.sections.flatMap((section) => section.components ?? []);
	const [demos, apis] = await Promise.all([
		Promise.all(
			ids.map(async (id) => [id, { component: (await components[`./docs/${name}/${id}.svelte`]()).default, source: sources[`./docs/${name}/${id}.svelte`] }] as const)
		).then(Object.fromEntries),
		Promise.all(presented.map(async (component) => [component, await readmes[`../../../components/${component}/README.md`]()] as const)).then(Object.fromEntries)
	]);
	return { ...docs, demos, apis };
}
