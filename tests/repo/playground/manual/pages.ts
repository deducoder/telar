import type { Component } from 'svelte';
import { groups, home, type Group } from './routes';

/** What every page file of `pages/` exports as `page`: the menu and the search read it, so a page is added with one file. */
export interface PageInfo {
	title: string;
	group: Group;
	/** Where it goes inside its group. */
	order: number;
	/** What it is, in a sentence: the lead of its board in the canvas. The pages of components have it. */
	description?: string;
}

export interface ManualPage extends PageInfo {
	/** The address of the page: its path under `pages/` without the extension (`components/selection`). */
	path: string;
	load: () => Promise<Component>;
}

// Only `main.ts` on the `?doc` branch imports this file, and the pages are read here one by one, so no other address loads them
const infos = import.meta.glob<PageInfo | undefined>('./pages/**/*.svelte', { import: 'page' });
const bodies = import.meta.glob<Component>('./pages/**/*.svelte', { import: 'default' });

export const pages: ManualPage[] = (
	await Promise.all(
		Object.keys(infos).map(async (file) => {
			const path = file.slice('./pages/'.length, -'.svelte'.length);
			const info = await infos[file]();
			if (!info?.title) throw new Error(`The page ${path} does not export \`page\` with a title`);
			if (!groups.includes(info.group)) throw new Error(`The page ${path} is in the group ${info.group}, and the groups are ${groups.join(', ')}`);
			return { path, ...info, load: bodies[file] };
		})
	)
).sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.order - b.order);

/** The page an address asks for: an empty one is the start. */
export const find = (path: string): ManualPage | undefined => pages.find((one) => one.path === (path || home));
