import type { Locator, Page } from 'playwright-core';

export interface Options {
	/** How long each wait of a helper lasts, in ms; 0 for no limit. 5000 without it. */
	timeout?: number;
}

export interface SheetHelper {
	/** The dialog of the sheet: look for your own texts and fields inside it. */
	root: Locator;
	/** Waits until the sheet shows and has stopped moving: after opening it, and after anything that changes its height or its section. */
	opened(): Promise<void>;
	/** The button of its head that closes it, or goes back from a section. A sheet with changes then asks before closing. */
	close(): Promise<void>;
	/** The check of its head. */
	done(): Promise<void>;
	/** Waits until the sheet is gone from the page. */
	closed(): Promise<void>;
}

/** A `Sheet`, found by its title. Without it, the only one in the page: with more than one, as a section over its sheet, give the title. */
export function sheet(page: Page, title?: string, options?: Options): SheetHelper;

export interface FabHelper {
	/** The button, or the link when it has `href`. */
	root: Locator;
	/** Whether it is folded to its icon, as it is while the content scrolls down. */
	isFolded(): Promise<boolean>;
	/** Waits until it is folded and has stopped moving. */
	folded(): Promise<void>;
	/** Waits until it shows its label and has stopped moving. */
	unfolded(): Promise<void>;
	tap(): Promise<void>;
}

/** A `Fab`, found by its label; without it, the one of the page. */
export function fab(page: Page, label?: string, options?: Options): FabHelper;
