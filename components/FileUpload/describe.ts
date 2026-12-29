/** The end of a name that always stays in sight: with it go the last letters of the name and its type. */
const END = 8;

/** A name in two parts, so what does not fit is cut in the middle. A letter is never cut from its accent, nor an emoji in two. */
export function cut(name: string): [start: string, end: string] {
	const letters = [...name.normalize('NFC')];
	return [letters.slice(0, -END).join(''), letters.slice(-END).join('')];
}

/** What a file weighs: `830 KB`, `1.2 MB`. */
export function weight(bytes: number): string {
	const units = ['KB', 'MB', 'GB'];
	let size = bytes / 1000;
	// A kilobyte is the least it says, except for nothing at all
	if (size < 1) return `${Math.ceil(size)} KB`;
	while (units.length > 1 && Math.round(size) >= 1000) {
		size /= 1000;
		units.shift();
	}
	return `${units[0] === 'KB' ? Math.round(size) : String(Math.round(size * 10) / 10)} ${units[0]}`;
}

/** The type that the end of a name says, `PDF`; nothing for a name without one. */
export const ending = (name: string): string => /[^.]\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toUpperCase() ?? '';
