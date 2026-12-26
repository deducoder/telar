import { fold } from '../shared/search';

/** What a command palette looks in: the title of an entry and its other names. `kind` is the group its results are read in. */
export interface Searchable {
	title: string;
	names?: string[];
	kind?: string;
}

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
		.map((one) => ({ ...one, rank: rank(one.entry) }))
		.filter((one) => one.rank < 2)
		.sort((a, b) => a.rank - b.rank || a.kind - b.kind)
		.map((one) => one.entry);
}
