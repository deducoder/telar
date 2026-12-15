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
	/** The section has changes not yet confirmed with its check: a pull down that hides the sheet asks first. */
	readonly dirty: boolean;
	/** The last text field the person typed in on this screen: keeping on editing takes the focus back to it. */
	readonly edited?: HTMLElement;
	readonly off: boolean;
	readonly waiting: boolean;
	/** Where the section drew its content, once it has been taken to the frame. */
	readonly pane?: HTMLElement;
	/** The part of the pane that scrolls. */
	readonly body?: HTMLElement;
	/** The arrow of the head, the veil and Escape: it asks first when there are unsaved changes. */
	back: () => void;
	/** Leaves without asking, even when the section is busy: the sheet under it is closing, or another section takes its place. */
	close: () => void;
}

// A plain list and a counter that says when it changed: what a cleanup reads is always the list as it is now.
const entries: { hand: Hand; owner: string | undefined }[] = [];
let version = $state(0);
// The open sheet that shows the sections, and its dialog, where their panes are taken.
// Plain variables: a cleanup reads them as they are now, not as they were when its flush began.
let owner: string | undefined;
let panel: HTMLElement | undefined;
// What «keep editing» does for the sheet that shows the sections: the notice of any of its screens takes the person back to the
// nearest screen with a field typed in, and that is only known by the sheet that sees them all.
let resume: (() => void) | undefined;

export const deck = {
	/** The sections that a sheet shows, the last one on top. */
	handsOf(sheet: string): readonly Hand[] {
		void version;
		return entries.filter((one) => one.owner === sheet).map((one) => one.hand);
	},
	/** Whether a sheet that is not a section is open: a section that opens now is handed to it. */
	get rooted() {
		return owner !== undefined;
	},
	/** The dialog of that sheet. */
	get panel() {
		return panel;
	},
	/** «Keep editing» in the notice of a screen: the sheet that shows the sections takes the person back to the nearest screen with a field typed in. */
	resume() {
		resume?.();
	},
	/** An open sheet takes the sections. Returns what lets go of them: the sections it holds close, deepest first, and a sheet that opened later keeps what it took. */
	claim(sheet: string, dialog: HTMLElement, keepEditing: () => void) {
		owner = sheet;
		panel = dialog;
		resume = keepEditing;
		return () => {
			for (const one of entries.filter((entry) => entry.owner === sheet).reverse()) one.hand.close();
			if (owner === sheet) {
				owner = undefined;
				panel = undefined;
				resume = undefined;
			}
		};
	},
	add(hand: Hand, host?: Hand) {
		const mine = untrack(() => owner);
		// A third section takes the place of the second, unless it is written in it: closing that one would take this one with it.
		const held = entries.filter((one) => one.owner === mine);
		if (held.length >= MAX_SECTIONS && held[held.length - 1].hand !== host) held[held.length - 1].hand.close();
		const entry = { hand, owner: mine };
		entries.push(entry);
		untrack(() => version++);
		return () => {
			const at = entries.indexOf(entry);
			if (at < 0) return;
			entries.splice(at, 1);
			untrack(() => version++);
		};
	}
};
