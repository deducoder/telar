import type { Locator, Page } from 'playwright-core';

export interface Options {
	/** How long each wait of a helper lasts, in ms; 0 for no limit. 5000 without it. */
	timeout?: number;
}

export interface SheetHelper {
	/** The dialog of the sheet: look for your own texts and fields inside it. */
	root: Locator;
	/** Waits until the sheet shows and has stopped moving: after opening it, and after anything that changes its height or its section (the sheet stays and its title changes). */
	opened(): Promise<void>;
	/** The button of its head that closes it, or goes back from a section. A sheet with changes then asks before closing. */
	close(): Promise<void>;
	/** The check of its head. */
	done(): Promise<void>;
	/** Waits until the sheet is gone from the page. */
	closed(): Promise<void>;
}

/** A `Sheet`, found by the title it shows now: a section shows inside its sheet, which then has the title of the section. Without a title, the only one in the page. */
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

export interface ToastHelper {
	/** The toast that shows: look for your texts inside it. */
	root: Locator;
	/** Waits until it shows and has stopped moving. */
	shown(): Promise<void>;
	text(): Promise<string>;
	/** Waits until no toast is left in the page: its 4 s and its exit, then the time of the helper. A mouse left on it, which stops its time, is moved to the corner first. */
	gone(): Promise<void>;
}

/** The `Toast` of the page. */
export function toast(page: Page, options?: Options): ToastHelper;

export interface TabBarHelper {
	/** The navigation. */
	root: Locator;
	/** The link of a tab, by its label. */
	tab(label: string): Locator;
	/** Taps a tab and waits until the product marks it as the current one and the bar has stopped moving. */
	go(label: string): Promise<void>;
	/** The label of the current tab. */
	current(): Promise<string>;
}

/** A `TabBar`, found by its `label`. */
export function tabBar(page: Page, label: string, options?: Options): TabBarHelper;

export interface MenuHelper {
	/** The menu, or the sheet of actions on a phone. */
	root: Locator;
	/** An option, by its whole text. */
	item(label: string): Locator;
	/** Opens it, if it is closed, and waits until it has stopped moving. */
	open(): Promise<void>;
	/** Opens it, if it is closed, and taps an option. */
	choose(label: string): Promise<void>;
	/** Waits until it is closed. */
	closed(): Promise<void>;
}

/** A `Menu`, found by the name of its trigger. */
export function menu(page: Page, trigger: string, options?: Options): MenuHelper;

/** An `ActionSheet`, found by the name of its trigger: a sheet on a phone and a menu from 1024 px. */
export function actionSheet(page: Page, trigger: string, options?: Options): MenuHelper;
