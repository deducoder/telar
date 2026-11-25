import type { Component } from 'svelte';
import type { Piece } from '../PiecePage.svelte';
import { boardOf } from './components';
import { pieces as declaredPieces } from 'virtual:manual-facts';
import { describePiece } from './readme';

type Gallery = Component<{ mode?: 'light' | 'dark' }>;

/** One piece of a board, ready to draw: its states are the ones of its own gallery, which the manual does not rewrite. */
export interface Section {
	/** The name of the file of the piece (`Switch`), the same one `?piece=` takes. */
	name: string;
	piece: Piece;
	/** What the README says it is, read when the manual is built: none for a piece that is only CSS. */
	description?: string;
	gallery: Gallery;
	/** The text of the file of the piece: the code of each of its examples is read from it. */
	source: string;
}

// The facts of every piece come in one module (`facts.ts`); the galleries load only for the board that is open
const galleries = import.meta.glob<Gallery>('../pieces/*.svelte', { import: 'default' });
const sources = import.meta.glob<string>('../pieces/*.svelte', { query: '?raw', import: 'default' });

/** The name, the title and the board of every piece: what the search of the manual looks in. */
export const pieceFacts = Object.entries(declaredPieces).map(([name, piece]) => ({ name, title: piece.title, board: piece.board }));

/** The pieces the canvas draws on the board of a page, by name, with their galleries loaded. */
export async function sectionsOf(path: string): Promise<Section[]> {
	const board = boardOf(path);
	return Promise.all(
		Object.keys(declaredPieces)
			.filter((name) => declaredPieces[name].board === board)
			.sort((a, b) => a.localeCompare(b))
			.map(async (name) => ({ name, piece: declaredPieces[name], description: describePiece(name), gallery: await galleries[`../pieces/${name}.svelte`](), source: await sources[`../pieces/${name}.svelte`]() }))
	);
}
