import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiOf } from './api';
import { parseChangelog } from './changelog';
import { headingId } from './contents';
import { literal } from './declared';
import type { Docs } from './docs/types';

// The sections of every page of the manual, read from its sources for the search: a page is not drawn to know them, and no list of
// them is written by hand. `manual.sections.browser.test.ts` compares them with the headings each page draws. It runs on the server.

const here = fileURLToPath(new URL('.', import.meta.url));
/** What the page Changes is made of: its sections are the versions the file writes, not headings of the page. */
export const changelogFile = join(here, '..', '..', '..', 'CHANGELOG.md');

export interface SectionFact {
	id: string;
	title: string;
}

const markup = (source: string): string => source.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
const script = (source: string): string => source.match(/<script(?![^>]*\bmodule\b)[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '';

/**
 * The titles of the headings a page writes, in order. A heading made of data stands for every `title:` of that data in the script of
 * the page: `<h2>{heads[name].title}</h2>` takes the ones of `const heads`, and `<h2>{group.title}</h2>` the ones of `const groups`. A piece of the foundations the page draws (`<InAction />`) adds the
 * headings it writes before its first example.
 */
function written(source: string): string[] {
	const titlesOf = (name: string) => {
		const declared = script(source).match(new RegExp(`\\n\\tconst ${name}\\b[^\\n]*[\\[{]\\n[\\s\\S]*?\\n\\t[\\]}];`))?.[0] ?? '';
		return [...declared.matchAll(/\btitle: (['"])((?:\\.|(?!\1).)*)\1/g)].map((one) => one[2].replace(/\\(.)/g, '$1'));
	};
	const parts = [...markup(source).matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>|<(InAction)\b/g)];
	return parts.flatMap(([, , inside, piece]) => {
		if (piece) return written(readFileSync(join(here, 'foundations', `${piece}.svelte`), 'utf8').split('<Modes')[0]);
		const data = inside.trim().match(/^\{(\w+)(\[[^\]]*\])?\.title\}$/);
		return data ? titlesOf(data[2] ? data[1] : `${data[1]}s`) : [inside.trim()];
	});
}

/** The `.svelte` files under `dir`, as paths relative to it. */
export const filesIn = (dir: string, inside = ''): string[] =>
	readdirSync(join(dir, inside), { withFileTypes: true }).flatMap((entry) =>
		entry.isDirectory() ? filesIn(dir, join(inside, entry.name)) : entry.name.endsWith('.svelte') ? [join(inside, entry.name)] : []
	);

/** The headings with the address the page gives each one (`readHeadings`): the slug of its title, numbered when it repeats. */
function addressed(titles: string[]): SectionFact[] {
	const taken = new Set<string>();
	return titles.map((title) => {
		const id = headingId(title, (one) => taken.has(one));
		taken.add(id);
		return { id, title };
	});
}

/** Whether the README of a component writes props, snippets or events, which the page then shows. */
const hasApi = (component: string): boolean => apiOf(readFileSync(join(here, '..', '..', '..', 'components', component, 'README.md'), 'utf8')).length > 0;

/** The sections a page of components takes from its data (`docs/<name>.ts`), with the address each one declares. */
function documented(source: string): SectionFact[] {
	const docs = literal<Docs>(source.slice(source.indexOf('=', source.indexOf('export const docs')) + 1));
	return [
		...docs.sections.map(({ id, title }) => ({ id, title })),
		...(docs.sections.some(({ blocks }) => blocks.some(({ type }) => type === 'try')) && docs.sections.some(({ components }) => components?.some(hasApi)) ? [{ id: 'props', title: 'Props' }] : []),
		...(docs.which ? [{ id: 'which-one', title: 'Which one' }] : []),
		...(docs.rules ? [{ id: 'rules', title: 'Rules' }] : [])
	];
}

/** The sections of each page, by its address (`foundations/space`). */
export function sectionsOfManual(): Record<string, SectionFact[]> {
	const pages = join(here, 'pages');
	return Object.fromEntries(
		filesIn(pages).map((file) => {
			const path = file.slice(0, -'.svelte'.length);
			if (path.startsWith('components/')) return [path, documented(readFileSync(join(here, 'docs', `${path.slice('components/'.length)}.ts`), 'utf8'))];
			if (path === 'foundations/changes') return [path, addressed(parseChangelog(readFileSync(changelogFile, 'utf8')).versions.map((one) => one.title))];
			return [path, addressed(written(readFileSync(join(pages, file), 'utf8')))];
		})
	);
}
