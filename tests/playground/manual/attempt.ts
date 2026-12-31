/** The props an example is drawn with and written with. A name that starts with `$` is for `make`: it is not a prop. */
export type Props = Record<string, any>;

/** What a person has chosen in the controls: the option of each pick, by its name, and whether each toggle is on. */
export interface Chosen {
	pick: Record<string, string>;
	on: Record<string, boolean>;
}

/** Why a control does not apply with what is chosen, as a person reads it, or nothing when it does. */
type Off = (chosen: Chosen) => string | false;

/** A control that chooses one of several options, each one with the props it gives. */
export interface Pick {
	name: string;
	/** The prop it changes, as the control says it. */
	prop: string;
	options: [name: string, props: Props][];
	off?: Off;
	/** The options that apply with what is chosen, when they are not all: the others are not there to choose. */
	only?: (chosen: Chosen) => string[] | undefined;
}

/** A control that turns its props on and off. */
export interface Toggle {
	name: string;
	prop: string;
	props: Props;
	/** What it changes that nobody sees, in words, under the name of its prop: it follows what is chosen. */
	says?: (props: Props) => string;
	/** Whether the example starts with it on. */
	on?: boolean;
	off?: Off;
}

/** The states of a piece, fixed, for its table: each form of the piece is a column. */
export interface States {
	/** What takes the class of a state inside the piece. */
	control: string;
	/** Its columns are narrow enough to stay side by side on a phone, where each state would otherwise go with its forms under it. */
	columns?: boolean;
	/** The piece is as small as what is in it: on a phone the forms of a state go three in a line, not one under the other. */
	small?: boolean;
	/** Its forms are as wide as their words, as buttons side by side: they take more or fewer lines with the room of their box, not of the window. With `small`, three in a line until each one has its column. */
	words?: boolean;
	/** `width` is the one of its column, for a form that is as wide in any place: the forms without it share the rest, and on a phone those with it go side by side. */
	/** `without` are the states that a form does not have: their place says so instead of drawing it as at rest. */
	forms: { name: string; props: Props; width?: number; without?: string[] }[];
	/** `held` is the class of a state of the pointer or the keyboard (`is-hover`). */
	/** `props` is a function when they depend on the form they are given to. */
	rows: { name: string; held?: string; props?: Props | ((form: Props) => Props) }[];
}

/** What a form is drawn with in a state. */
export const givenTo = (form: Props, props?: Props | ((form: Props) => Props)): Props => ({ ...form, ...(typeof props === 'function' ? props(form) : props) });

/** The controls of an example that a person tries (`docs/<page>/<id>.ts`, next to the `<id>.svelte` that draws it). */
export interface Attempt {
	/** The values that the code writes with a name (`BELL`), as the strokes of the icons. */
	names?: Record<string, string>;
	/** The type of a list, by its prop, when what is in it does not say it by itself. The file imports it with its component. */
	types?: Record<string, string>;
	/** The pick that turns the piece into another one: the example is drawn again at once instead of moving from one to the other. */
	shape?: string;
	/** What the example takes by name and is no prop: it chooses which part of it is drawn (`{#if inside === 'text'}`), and its code has only that part. */
	parts?: string[];
	/** The height of the tallest thing it draws: its box keeps the room for it, so nothing under it moves with what is chosen. */
	tall?: number;
	/** The height of the screen it draws, for a piece that is fixed to its screen: the box is that screen, from edge to edge. */
	screen?: number;
	/** The height of the window it is drawn open in, for a piece that opens over the page: with two, the first is for a box wider than 760. Its button opens it, and its controls go under it. */
	drawn?: number | [wide: number, narrow: number];
	/** The piece needs the whole width of its box: its controls go under it, not next to it. */
	wide?: boolean;
	/** The piece takes the whole box: its form depends on the room it has. */
	whole?: boolean;
	picks: Pick[];
	toggles: Toggle[];
	/** The props of the piece from the ones the controls give. */
	make?: (props: Props) => Props;
	states?: States;
}

const says = new WeakMap<object, string>();
/**
 * A value that is not written from what it holds, as a function, a file or a pattern: `value` is the one the example uses and `code` the one
 * its code says. A function of the published manual is no longer as its file wrote it.
 */
export const written = <T extends object>(code: string, value: T): T => (says.set(value, code), value);
/** What the code says for a value of those. */
export const codeSaid = (value: unknown): string | undefined => (value && ['object', 'function'].includes(typeof value) ? says.get(value as object) : undefined);

/** What the controls say as the example opens. */
export const fresh = ({ picks, toggles }: Attempt): Chosen => ({
	pick: Object.fromEntries(picks.map(({ name, options }) => [name, options[0][0]])),
	on: Object.fromEntries(toggles.map(({ name, on }) => [name, !!on]))
});

/**
 * What the controls say now: one that does not apply, or whose option does not, says its first one, or is off. What a person chose is kept
 * apart, so it comes back when it applies again.
 */
export const settled = ({ picks, toggles }: Attempt, chosen: Chosen): Chosen => ({
	pick: Object.fromEntries(picks.map(({ name, options, off, only }) => [name, off?.(chosen) || only?.(chosen)?.includes(chosen.pick[name]) === false ? options[0][0] : chosen.pick[name]])),
	on: Object.fromEntries(toggles.map(({ name, off }) => [name, chosen.on[name] && !off?.(chosen)]))
});

/** The props that what is chosen gives: the piece is drawn with them and its code is written with them. */
export function propsOf(attempt: Attempt, wanted: Chosen): Props {
	const { picks, toggles, make } = attempt;
	const chosen = settled(attempt, wanted);
	const given: Props = {};
	for (const { name, options } of picks) Object.assign(given, options.find(([one]) => one === chosen.pick[name])![1]);
	for (const { name, props } of toggles) if (chosen.on[name]) Object.assign(given, props);
	return make ? make(given) : given;
}

/** The props of now, with the same list or object of `before` for the ones that say the same. */
export function steady(before: Props, now: Props): Props {
	const says = (value: unknown) => JSON.stringify(value, (_, one) => codeSaid(one) ?? (typeof one === 'function' ? String(one) : one));
	const steadied = Object.fromEntries(Object.entries(now).map(([name, value]) => [name, value && typeof value === 'object' && said.get(before[name]) === says(value) ? before[name] : value]));
	// As they are given: a piece writes in its own list what a person changes
	for (const value of Object.values(steadied)) if (value && typeof value === 'object' && !said.has(value)) said.set(value, says(value));
	return steadied;
}
/** Gives a piece that is already drawn only what is not the same: what a person did in it stays. */
export function hand(live: Props, before: Props, now: Props): void {
	for (const name of Object.keys(before)) if (!(name in now)) delete live[name];
	for (const name of Object.keys(now)) if (!(name in before) || now[name] !== before[name]) live[name] = now[name];
}

/** The iframe of a piece that is drawn open, with the props its example takes: `given` in the window of the page, heard in its own. */
export interface DrawnWindow extends HTMLElement {
	given?: Props;
}

const said = new WeakMap<object, string>();
