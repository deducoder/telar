import { untrack } from 'svelte';

/** How a person leaves a sheet: Escape, a tap out of it, a pull down, or the close or the arrow that Telar draws. */
export type LeavesBy = 'escape' | 'veil' | 'drag' | 'close';

/** What the sheets that are open need to know about each other: which are sections and how many. */
export interface Live {
	section: boolean;
	/** The sheet it is, and the ones it is written in, from the outermost. */
	readonly id: string;
	readonly within: readonly string[];
	/** What it is as a screen: whether it is still open and what it is written in. */
	readonly hand: Hand;
	close: () => void;
}

const live: Live[] = [];
/** How many sections go under a sheet: one more does not open. */
const MAX_SECTIONS = 3;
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

/** Whether `hand` is written in `other`, at any depth. */
function within(hand: Hand, other: Hand): boolean {
	return !!hand.host && (hand.host === other || within(hand.host, other));
}

/** Whether a section has no place under the open sheet: it holds the sections it shows and the ones drawn as a layer of their own.
 * Of sections written one in the other that open at once, the deepest asks first: the ones it is written in come before it and
 * count, and the ones written in it come after it and do not. */
export function full(hand: Hand) {
	return untrack(() => {
		const before = new Set([
			...entries.filter((one) => one.owner === owner).map((one) => one.hand),
			...live.filter((one) => one.section).map((one) => one.hand)
		]);
		for (let one = hand.host; one; one = one.host) before.add(one);
		return [...before].filter((one) => one.open && !within(one, hand)).length >= MAX_SECTIONS;
	});
}

/** Takes a sheet in: a sheet that is not a section closes the others, but not the sections written in it, which may have opened with it. A section that does not fit is not taken. Returns what takes it out. */
export function register(entry: Live) {
	if (!entry.section) {
		for (const other of [...live]) if (!other.section || !other.within.includes(entry.id)) other.close();
	} else if (full(entry.hand)) return;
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
	/** Whether the section is still open: one that leaves in the same change in which another opens no longer counts. */
	readonly open: boolean;
	/** The section it is written in, if any. */
	readonly host?: Hand;
	/** What a screen reader calls the sheet while the section shows. */
	readonly label: string;
	/** The title that Telar draws in the head, when the head is not of the product. */
	readonly title?: string;
	/** The product draws its head: the one of Telar is not shown. */
	readonly free: boolean;
	readonly subtitle?: string;
	readonly backLabel: string;
	readonly doneLabel?: string;
	readonly doneName?: string;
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
	/** What the product wrote over the content and under it, in the frame too. */
	readonly header?: HTMLElement;
	readonly foot?: HTMLElement;
	/** Asks the product whether the person may leave this screen. */
	may: (by: LeavesBy) => boolean;
	/** The arrow of the head and Escape: it asks first. */
	back: (by: LeavesBy) => void;
	/** Leaves without asking, even when the section is busy: the sheet under it is closing. */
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
	/** Hands a section to the open sheet, on top of the others and under the ones written in it, which may have opened with it. Returns what takes it out, or nothing when it does not fit. */
	add(hand: Hand) {
		if (full(hand)) return;
		const entry = { hand, owner };
		const inside = untrack(() => entries.findIndex((one) => one.owner === owner && within(one.hand, hand)));
		entries.splice(inside < 0 ? entries.length : inside, 0, entry);
		untrack(() => version++);
		return () => {
			const at = entries.indexOf(entry);
			if (at < 0) return;
			entries.splice(at, 1);
			untrack(() => version++);
		};
	}
};
