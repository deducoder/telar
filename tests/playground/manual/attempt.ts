/** The props an example is drawn with and written with. A name that starts with `$` is for `make`: it is not a prop. */
export type Props = Record<string, any>;

/** What a person has chosen in the controls: the option of each pick, by its name, and whether each toggle is on. */
export interface Chosen {
	pick: Record<string, string>;
	on: Record<string, boolean>;
}

/** A control that chooses one of several options, each one with the props it gives. */
export interface Pick {
	name: string;
	/** The prop it changes, as the control says it. */
	prop: string;
	options: [name: string, props: Props][];
}

/** A control that turns its props on and off. */
export interface Toggle {
	name: string;
	prop: string;
	props: Props;
	/** Whether the example starts with it on. */
	on?: boolean;
}

/** The controls of an example that a person tries (`docs/<page>/<id>.ts`, next to the `<id>.svelte` that draws it). */
export interface Attempt {
	/** The values that the code writes with a name (`BELL`), as the strokes of the icons. */
	names?: Record<string, string>;
	/** The pick that turns the piece into another one: the example is drawn again at once instead of moving from one to the other. */
	shape?: string;
	picks: Pick[];
	toggles: Toggle[];
	/** The props of the piece from the ones the controls give. */
	make?: (props: Props) => Props;
}

/** What the controls say as the example opens. */
export const fresh = ({ picks, toggles }: Attempt): Chosen => ({
	pick: Object.fromEntries(picks.map(({ name, options }) => [name, options[0][0]])),
	on: Object.fromEntries(toggles.map(({ name, on }) => [name, !!on]))
});

/** The props that what is chosen gives: the piece is drawn with them and its code is written with them. */
export function propsOf({ picks, toggles, make }: Attempt, chosen: Chosen): Props {
	const given: Props = {};
	for (const { name, options } of picks) Object.assign(given, options.find(([one]) => one === chosen.pick[name])![1]);
	for (const { name, props } of toggles) if (chosen.on[name]) Object.assign(given, props);
	return make ? make(given) : given;
}
