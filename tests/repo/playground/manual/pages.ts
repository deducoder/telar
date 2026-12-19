import type { Component } from 'svelte';
import { pages as declaredPages } from 'virtual:manual-facts';
export { version } from 'virtual:manual-facts';
import { families, groups, home, type Group } from './routes';

/** What every page file of `pages/` exports as `page`: the menu and the search read it, so a page is added with one file. */
export interface PageInfo {
	title: string;
	group: Group;
	/** The family it is read in inside its group, one of `families`. Start has none. */
	family?: string;
	/** Where it goes inside its family. */
	order: number;
	/** What it is, in a sentence: the lead of its board in the canvas. The pages of components have it. */
	description?: string;
}

export interface ManualPage extends PageInfo {
	/** The address of the page: its path under `pages/` without the extension (`components/selection`). */
	path: string;
	load: () => Promise<Component>;
}

const familyPlace = ({ group, family }: PageInfo) => (group === 'Start' ? 0 : families[group].indexOf(family!));

// Only `main.ts` on the `?doc` branch imports this file. What each page declares comes in one module (`facts.ts`); a page loads when it is opened
const bodies = import.meta.glob<Component>('./pages/**/*.svelte', { import: 'default' });

export const pages: ManualPage[] = Object.entries(declaredPages)
	.map(([path, info]) => {
		if (!info?.title) throw new Error(`The page ${path} does not export \`page\` with a title`);
		if (!groups.includes(info.group)) throw new Error(`The page ${path} is in the group ${info.group}, and the groups are ${groups.join(', ')}`);
		const known = info.group === 'Start' ? [undefined] : families[info.group];
		if (!known.includes(info.family)) throw new Error(`The page ${path} is in the family ${info.family}, and the families of ${info.group} are ${known.join(', ')}`);
		return { path, ...info, load: bodies[`./pages/${path}.svelte`] };
	})
	.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || familyPlace(a) - familyPlace(b) || a.order - b.order);

/** The page an address asks for: an empty one is the start. */
export const find = (path: string): ManualPage | undefined => pages.find((one) => one.path === (path || home));
