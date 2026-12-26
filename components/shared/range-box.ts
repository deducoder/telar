import { getContext, setContext } from 'svelte';

/** What a box of a range and the piece it holds tell each other. The range draws the name, the help and the error once for its two boxes. */
export interface InRange {
	/** The ids of what the range says under its boxes. */
	readonly describedby: string | undefined;
	/** The period is wrong, so both boxes are. */
	readonly wrong: boolean;
	/** It is the second box: what it opens ends where it ends, and not past the range. */
	readonly last: boolean;
	/** The other end of a range of quantities, where the buttons of less and more stop. What is written is not stopped: the range says it. */
	readonly least: number | undefined;
	readonly most: number | undefined;
	/** The id of the form of the range, when it is not inside it. */
	readonly form: string | undefined;
	readonly disabled: boolean;
	/** What the product says of a number the box does not take. */
	why(why: 'format' | 'min' | 'max'): string | undefined;
	/** What is wrong with this box alone, which the range says; `true` only draws its border. */
	tell(error: string | boolean | undefined): void;
}

const KEY = Symbol('range box');

/** What is drawn inside is the piece of one box of a range. */
export const holdBox = (box: InRange): void => void setContext(KEY, box);

/** The box a piece is in, when it is the one of a range. */
export const rangeBox = (): InRange | undefined => getContext(KEY);

/** The frame of the piece takes the box: a field in something the piece opens is not of the range. */
export function takeBox(): InRange | undefined {
	const box = rangeBox();
	if (box) setContext(KEY, undefined);
	return box;
}
