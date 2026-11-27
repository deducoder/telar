import { boards, offCanvas } from './components';
import type { Group } from './routes';

/** What the search of the manual finds: a page, or a piece that is drawn in a page. Both open a page. */
export interface Entry {
	kind: 'page' | 'piece';
	/** What is read in the row. */
	title: string;
	/** The second line of the row: the group of a page, and for a piece its group and the page where it is drawn. */
	detail: string;
	/** The page it opens. */
	path: string;
	/** What the text is looked for in. */
	names: string[];
}

interface PageFacts {
	path: string;
	title: string;
	group: Group;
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
	'15b Screen flows': 'foundations/screen-flows'
};

/** The text as it is compared: no accents, no case, no spaces around. */
export const fold = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** The entries of the search: every page of the menu, and every piece with the page that shows it (a piece whose board has no page is left out). */
export function indexOf(pages: PageFacts[], pieces: PieceFacts[]): Entry[] {
	const byPath = new Map(pages.map((one) => [one.path, one]));
	const entries: Entry[] = pages.map((one) => ({ kind: 'page', title: one.title, detail: one.group, path: one.path, names: [one.title] }));
	for (const piece of pieces) {
		const path = [...boards, ...offCanvas].find((one) => one.board === piece.board)?.path ?? foundationPaths[piece.board];
		const page = path ? byPath.get(path) : undefined;
		if (!page) continue;
		entries.push({ kind: 'piece', title: piece.title, detail: `${page.group} · ${page.title}`, path: page.path, names: [piece.title, piece.name] });
	}
	return entries;
}

/** The entries whose name has the text in it, pages before pieces and, in each, the names that start with the text first. */
export function search(entries: Entry[], text: string): Entry[] {
	const wanted = fold(text);
	if (!wanted) return [];
	const rank = (entry: Entry) => {
		const names = entry.names.map(fold);
		const at = Math.min(...names.map((name) => (name.includes(wanted) ? (name.startsWith(wanted) ? 0 : 1) : 2)));
		return at;
	};
	return entries
		.map((entry, order) => ({ entry, order, rank: rank(entry) }))
		.filter((one) => one.rank < 2)
		.sort((a, b) => (a.entry.kind === b.entry.kind ? 0 : a.entry.kind === 'page' ? -1 : 1) || a.rank - b.rank || a.order - b.order)
		.map((one) => one.entry);
}
