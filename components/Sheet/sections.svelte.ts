import { untrack } from 'svelte';

/** What the sheets that are open need to know about each other: which are sections and how many. */
export interface Live {
	section: boolean;
	close: () => void;
}

const live: Live[] = [];
const MAX_SECTIONS = 2;
// How many sections are open: the sheet under them steps aside to the left.
let count = $state(0);
// How tall the sheet under a section sits: the section takes the same height and place.
let height = $state<'half' | 'full'>();

export const sections = {
	get open() {
		return count;
	},
	get under() {
		return height;
	},
	set under(next: 'half' | 'full' | undefined) {
		height = next;
	}
};

/** Takes a sheet in: a sheet that is not a section closes the others, and a third section closes the second. Returns what takes it out. */
export function register(entry: Live) {
	if (!entry.section) {
		for (const other of [...live]) other.close();
	} else {
		const open = live.filter((other) => other.section);
		if (open.length >= MAX_SECTIONS) open[open.length - 1].close();
	}
	live.push(entry);
	if (entry.section) untrack(() => count++);
	return () => {
		const at = live.indexOf(entry);
		if (at >= 0) live.splice(at, 1);
		if (entry.section) untrack(() => count--);
	};
}
