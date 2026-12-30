import { boards, offCanvas } from './components';
import type { Group } from './routes';
import { stateNames } from './states/states';
import { statusNames } from './statuses';

/** What the search of the manual finds: a page, a piece that is drawn in a page, or a section of one. All of them open a page. */
export interface Entry {
	kind: 'page' | 'piece' | 'section';
	/** What is read in the row. */
	title: string;
	/** The second line of the row: the group of a page, and for a piece its group and the page where it is drawn. */
	detail: string;
	/** The page it opens. */
	path: string;
	/** The section of that page it opens it in. */
	section?: string;
	/** What the text is looked for in. */
	names: string[];
}

interface PageFacts {
	path: string;
	title: string;
	group: Group;
	family?: string;
}

interface PieceFacts {
	/** The name of the file of the piece (`OptionGroup`). */
	name: string;
	title: string;
	board: string;
}

/** The boards of Foundations where the canvas draws a few pieces: their page is one of Foundations. */
const foundationPaths: Record<string, string> = {
	'13 Iconography': 'foundations/iconography',
	'14 Accessibility': 'foundations/accessibility',
	'15b Screen flows': 'foundations/screen-flows',
	'09b Detail sheet': 'foundations/detail-sheet'
};

/** What a page is also found by, besides its title and its family: the pages of the states and of the statuses, by the name of each one. */
const otherNames: Record<string, string[]> = {
	'foundations/states': ['Estados de una pieza', ...stateNames],
	'foundations/statuses': ['Estados', ...Object.values(statusNames), ...Object.keys(statusNames)]
};

/** The entries of the search: every page of the menu, every piece with the page that shows it (a piece whose board has no page is left out) and every section. */
export function indexOf(pages: PageFacts[], pieces: PieceFacts[], sections: Record<string, { id: string; title: string }[]> = {}): Entry[] {
	const byPath = new Map(pages.map((one) => [one.path, one]));
	const entries: Entry[] = pages.map((one) => ({ kind: 'page', title: one.title, detail: one.group, path: one.path, names: [one.title, ...(one.family ? [one.family] : []), ...(otherNames[one.path] ?? [])] }));
	for (const piece of pieces) {
		const path = [...boards, ...offCanvas].find((one) => one.board === piece.board)?.path ?? foundationPaths[piece.board];
		const page = path ? byPath.get(path) : undefined;
		if (!page) continue;
		entries.push({ kind: 'piece', title: piece.title, detail: `${page.group} · ${page.title}`, path: page.path, names: [piece.title, piece.name] });
	}
	for (const page of pages) {
		for (const { id, title } of sections[page.path] ?? []) entries.push({ kind: 'section', title, detail: `${page.group} · ${page.title}`, path: page.path, section: id, names: [title] });
	}
	return entries;
}
