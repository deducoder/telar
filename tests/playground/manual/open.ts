import type { Component } from 'svelte';
import { docsOf, type LoadedDocs } from './documents';
import { find, type ManualPage } from './pages';

/** A page of the manual ready to draw: what its address names, with its body and, on a page of components, its examples. */
export interface OpenPage {
	path: string;
	/** None when the address names a page that does not exist. */
	page: ManualPage | undefined;
	body: Component | undefined;
	docs?: LoadedDocs;
}

/** Loads the page of the manual a path names: the first one the address opens and each one opened after it. */
export async function openPage(path: string): Promise<OpenPage> {
	const page = find(path);
	const [body, docs] = await Promise.all([page?.load(), page?.group === 'Components' ? docsOf(page.path) : undefined]);
	return { path, page, body, docs };
}
