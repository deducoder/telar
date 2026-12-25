/** A block of a section of a page of components, in the order of the board of the canvas. */
export type Block =
	/** A paragraph under the title of the section; it may carry `<code>` and `<b>`. */
	| { type: 'text'; text: string }
	/** A live example: the file `docs/<page>/<id>.svelte` draws it and its code is that file's. */
	| { type: 'demo'; id: string; /** The piece of the playground that holds the full gallery of states. */ piece: string; /** The sentence under the example. */ caption?: string; /** The example draws its own screen, frame included: the box of the manual is that screen, so it shows edge to edge with no frame of its own. */ flush?: boolean; /** The height, in pixels, of the screen the example draws over, for a layer (veil, sheet, dialog) that covers its screen: the example is drawn inside that box and its code is the layer alone. */ screen?: number; }
	/** A screen of `ManualScreen` in a phone of its own size, in an iframe: for what depends on the height of the window, which an example drawn in the page does not have. */
	| { type: 'device'; screen: string; /** The name of the phone for a screen reader. */ title: string; width: number; height: number; caption?: string }
	| { type: 'rules'; items: string[] }
	| { type: 'table'; head: string[]; rows: string[][] };

export interface DocSection {
	/** The address of the section: the heading carries it, and `#id` links to it. */
	id: string;
	/** 2 for a section and 3 for a subsection. */
	level: 2 | 3;
	title: string;
	/** The components this section presents, by name: under its title goes the import of each one with its folder on GitHub. A component is presented once in the whole manual, in its main section; a section of only classes, a rule or an example of a screen presents none. */
	components?: string[];
	blocks: Block[];
}

/** What a board of the canvas says about its page: written once from the board, and the source of the page from then on. */
export interface Docs {
	sections: DocSection[];
	/** «Which one»: a table of need and use. A board without it shows none. */
	which?: { head: string[]; rows: string[][] };
	/** «Rules»: a list. A board without it shows none. */
	rules?: string[];
}
