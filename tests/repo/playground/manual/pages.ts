import type { Component } from 'svelte';
import { groups, home, type Group } from './routes';

/** What every page file of `pages/` exports as `page`: the menu and the search read it, so a page is added with one file. */
export interface PageInfo {
	title: string;
	group: Group;
	/** Where it goes inside its group. */
	order: number;
}

export interface ManualPage extends PageInfo {
	/** The address of the page: its path under `pages/` without the extension (`components/selection`). */
	path: string;
	load: () => Promise<Component>;
}


const infos = import.meta.glob<PageInfo>('./pages/**/*.svelte', { import: 'page', eager: true });
const bodies = import.meta.glob<Component>('./pages/**/*.svelte', { import: 'default' });

export const pages: ManualPage[] = Object.keys(infos)
	.map((file) => ({ path: file.slice('./pages/'.length, -'.svelte'.length), ...infos[file], load: bodies[file] }))
	.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.order - b.order);

/** The page an address asks for: an empty one is the start. */
export const find = (path: string): ManualPage | undefined => pages.find((one) => one.path === (path || home));
