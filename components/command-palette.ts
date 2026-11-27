/** What a command palette looks in: the title of an entry and its other names. `kind` is the group its results are read in. */
export interface Searchable {
	title: string;
	names?: string[];
	kind?: string;
}

const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** The text as it is compared: no accents, no case, no spaces around or repeated. */
export const fold = (text: string): string => plain(text).replace(/\s+/g, ' ').trim();

/**
 * The entries and actions with the text in one of their names: first the ones with a name that starts with it. Among equals, the
 * kinds go in the order the entries give them, the actions go last, and each keeps the order it was given in.
 */
export function find<T extends Searchable>(entries: T[], actions: T[], text: string): T[] {
	const wanted = fold(text);
	if (!wanted) return [];
	const kinds = [...new Set(entries.map((one) => one.kind))];
	const rank = (one: Searchable) => Math.min(...[one.title, ...(one.names ?? [])].map(fold).map((name) => (name.startsWith(wanted) ? 0 : name.includes(wanted) ? 1 : 2)));
	return [...entries.map((entry) => ({ entry, kind: kinds.indexOf(entry.kind) })), ...actions.map((entry) => ({ entry, kind: kinds.length }))]
		.map((one, order) => ({ ...one, order, rank: rank(one.entry) }))
		.filter((one) => one.rank < 2)
		.sort((a, b) => a.rank - b.rank || a.kind - b.kind || a.order - b.order)
		.map((one) => one.entry);
}

/** A title in three parts: what is before the text, the part that matches it, as the title writes it, and what is after. */
export function mark(title: string, text: string): [string, string, string] {
	const wanted = fold(text);
	// Where each letter of the folded title is in the title: an accent written on its own folds to nothing
	let folded = '';
	const places: number[] = [];
	let place = 0;
	for (const letter of title) {
		for (const one of plain(letter)) {
			folded += one;
			places.push(place);
		}
		place += letter.length;
	}
	const at = wanted ? folded.indexOf(wanted) : -1;
	if (at < 0) return [title, '', ''];
	const from = places[at];
	const to = places[at + wanted.length] ?? title.length;
	return [title.slice(0, from), title.slice(from, to), title.slice(to)];
}
