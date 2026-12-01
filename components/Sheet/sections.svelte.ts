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

/** What a section hands to the sheet that is open under it, so that sheet shows it in its own frame: one sheet, the content changes. */
export interface Hand {
	readonly title: string;
	readonly subtitle?: string;
	readonly backLabel: string;
	readonly doneLabel?: string;
	/** The one action on the right of the head of a section with no check. */
	readonly headAction?: { icon: string; label: string; onclick: () => void };
	/** The id of the form of the section, which its check submits. */
	readonly formId: string;
	readonly busy: boolean;
	readonly off: boolean;
	readonly waiting: boolean;
	/** Where the section drew its content, once it has been taken to the frame. */
	readonly pane?: HTMLElement;
	/** The arrow of the head, the veil and Escape: it asks first when there are unsaved changes. */
	back: () => void;
	/** Leaves without asking. */
	close: () => void;
}

// A plain list and a counter that says when it changed: what a cleanup reads is always the list as it is now.
const hands: Hand[] = [];
let version = $state(0);
let rooted = $state(false);
let panel = $state.raw<HTMLElement>();

export const deck = {
	/** The sections the open sheet shows, the last one on top. */
	get hands(): readonly Hand[] {
		void version;
		return [...hands];
	},
	/** Whether a sheet that is not a section is open: a section that opens now is handed to it. */
	get rooted() {
		return rooted;
	},
	set rooted(next: boolean) {
		rooted = next;
	},
	/** The dialog of that sheet, where the panes of its sections are taken. */
	get panel() {
		return panel;
	},
	set panel(next: HTMLElement | undefined) {
		panel = next;
	},
	add(hand: Hand) {
		// A third section takes the place of the second.
		if (hands.length >= MAX_SECTIONS) hands[hands.length - 1].close();
		hands.push(hand);
		untrack(() => version++);
		return () => {
			const at = hands.indexOf(hand);
			if (at >= 0) hands.splice(at, 1);
			untrack(() => version++);
		};
	}
};
