const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** The text as it is compared: no accents, no case, no spaces around or repeated. */
export const fold = (text: string): string => plain(text).replace(/\s+/g, ' ').trim();

/** A name in three parts: what is before the text, the part that matches it, as the name writes it, and what is after. */
export function mark(name: string, text: string): [string, string, string] {
	const wanted = fold(text);
	// Where each letter of the folded name is in the name: an accent written on its own folds to nothing
	let folded = '';
	const places: number[] = [];
	let place = 0;
	for (const letter of name) {
		for (const one of plain(letter)) {
			folded += one;
			places.push(place);
		}
		place += letter.length;
	}
	const at = wanted ? folded.indexOf(wanted) : -1;
	if (at < 0) return [name, '', ''];
	const from = places[at];
	const to = places[at + wanted.length] ?? name.length;
	return [name.slice(0, from), name.slice(from, to), name.slice(to)];
}
