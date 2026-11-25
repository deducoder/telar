/** A block of a section of a page of components, in the order of the board of the canvas. */
export type Block =
	/** A paragraph under the title of the section; it may carry `<code>` and `<b>`. */
	| { type: 'text'; text: string }
	/** A live example: the file `docs/<page>/<id>.svelte` draws it and its code is that file's. */
	| { type: 'demo'; id: string; /** The piece of the playground that holds the full gallery of states. */ piece: string; /** The sentence under the example. */ caption?: string; /** The height, in pixels, of the screen the example draws over, for a layer (veil, sheet, dialog) that covers its screen: the example is drawn inside that box and its code is the layer alone. */ screen?: number; /** The example is a screen of a phone: the manual draws the phone (status bar, home indicator, the scroll `scrolled` px up) and the code is what the screen holds. `gap` is the space between its blocks. */ phone?: { gap: number; scrolled?: number; compact?: boolean } }
	| { type: 'rules'; items: string[] }
	| { type: 'table'; head: string[]; rows: string[][] };

export interface DocSection {
	/** The address of the section: the heading carries it, and `#id` links to it. */
	id: string;
	/** 2 for a section and 3 for a subsection. */
	level: 2 | 3;
	title: string;
	blocks: Block[];
}

/** What a board of the canvas says about its page: written once from the board, and the source of the page from then on. */
export interface Docs {
	/** The line of import under the title, with its Copy button. */
	import: string;
	/** `Decided`: the status badge. */
	status: string;
	/** `Layer 2 · System`. */
	layer: string;
	sections: DocSection[];
	/** «Which one»: a table of need and use. A board without it shows none. */
	which?: { head: string[]; rows: string[][] };
	/** «Rules»: a list. A board without it shows none. */
	rules?: string[];
}
