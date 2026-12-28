/** How the box of an example is: what its screen needs of it. */
interface Stage {
	/** The example draws its own screen, frame included: the box of the manual is that screen, so it shows edge to edge with no frame of its own. */
	flush?: boolean;
	/** The height, in pixels, of the screen the example draws over, for a layer (veil, sheet, dialog) that covers its screen: the example is drawn inside that box and its code is the layer alone. */
	screen?: number;
	/** The height, in pixels, of the window the example is drawn in, for a piece that an example only opens (`Sheet`, `Dialog`, `Menu`): it is drawn open, by the button of the example, in a window of its own as wide as the box. With two, the first is for a box wider than 760 and the second for a narrower one, where a piece in columns puts them one under the other. */
	drawn?: number | [wide: number, narrow: number];
}

/** A block of a section of a page of components, in the order of the board of the canvas. */
export type Block =
	/** A paragraph under the title of the section; it may carry `<code>` and `<b>`. */
	| { type: 'text'; text: string }
	/** A live example: the file `docs/<page>/<id>.svelte` draws it and its code is that file's. */
	| ({ type: 'demo'; id: string; /** The piece of the playground that holds the full gallery of states. */ piece: string; /** The sentence under the example. */ caption?: string } & Stage)
	/** The example a person tries, first in the section of its component: `docs/<page>/<id>.svelte` draws it with the props that its controls (`docs/<page>/<id>.ts`) give, and its code is written with the same ones. */
	| { type: 'try'; id: string; piece: string }
	/** The states of the component in one table, from the `states` that the controls of its example to try (`id`) declare. */
	| { type: 'state-table'; id: string; piece: string }
	/** One screen in several states, in a single example with a pill for each state: a state is a file as the one of an example. For the same screen in which one thing changes; its `id` is not the one of any of its states. */
	| ({ type: 'states'; id: string; piece: string; states: State[] } & Stage)
	/** Rules in bullets: each one starts with its idea in bold, `<b>Idea.</b> rule`. */
	| { type: 'rules'; items: string[] }
	/** Sizes, or what happens in each case; its cells may carry `<code>`. */
	| { type: 'table'; head: string[]; rows: string[][] };

export interface State {
	/** The file `docs/<page>/<id>.svelte` that draws it. */
	id: string;
	/** What its pill says: the state, in one or two words. */
	name: string;
	/** The sentence that explains it, in sight while it is chosen; it may carry `<code>` and `<b>`. */
	text: string;
}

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
