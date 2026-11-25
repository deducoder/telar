import type { Component } from 'svelte';
import type { Piece } from '../PiecePage.svelte';
import { boardOf } from './components';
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

// The facts of every piece are small and sit in the entry already (`main.ts` reads them to list the pieces); the galleries load only for the board that is open
const infos = import.meta.glob<Piece>('../pieces/*.svelte', { import: 'piece', eager: true });
const galleries = import.meta.glob<Gallery>('../pieces/*.svelte', { import: 'default' });
const sources = import.meta.glob<string>('../pieces/*.svelte', { query: '?raw', import: 'default' });
const nameOf = (file: string) => file.slice('../pieces/'.length, -'.svelte'.length);

/** The pieces the canvas draws on the board of a page, by name, with their galleries loaded. */
export async function sectionsOf(path: string): Promise<Section[]> {
	const board = boardOf(path);
	return Promise.all(
		Object.keys(infos)
			.filter((file) => infos[file].board === board)
			.sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
			.map(async (file) => ({ name: nameOf(file), piece: infos[file], description: describePiece(nameOf(file)), gallery: await galleries[file](), source: await sources[file]() }))
	);
}
