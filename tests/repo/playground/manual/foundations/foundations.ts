import source from '../../../../../tokens/tokens.json';

export type Mode = 'light' | 'dark';
export const modes: Mode[] = ['light', 'dark'];

/** How a person reads a mode on a page of the manual (the controls are in Spanish, as in the canvas). */
export const modeName = (mode: Mode): string => (mode === 'light' ? 'Claro' : 'Oscuro');

export type MotionToken = { name: string; value: string | number | Record<string, string>; usage?: string };

export type TextStyle = {
	name: string;
	family: string;
	fontSize: string;
	lineHeight: string;
	fontWeight: number;
	fontStyle?: string;
	letterSpacing?: string;
	fontVariantNumeric?: string;
	/** The size on a phone, `44/48`. */
	mobile?: string;
};

/** What the manual reads of `tokens/tokens.json` for type, space, layout, radius and motion. */
export type FoundationTokens = {
	type: {
		families: { serif: string; sans: string; mono: string };
		roles: { 'font-title': string; 'font-text': string };
		interface: TextStyle[];
		editorial: TextStyle[];
		data: TextStyle[];
		readingMeasure: { characters: number; maxWidth: string };
		minSize: string;
	};
	radius: { name: string; value: string; usage?: string }[];
	size: { touchMin: string; buttonPrimary: string };
	spacing: { name: string; value: string }[];
	motion: {
		product: MotionToken[];
		editorial: MotionToken[];
		reduced: { move: string; duration: string };
		maxProduct: string;
	};
	layout: {
		baseline: string;
		alignment: string;
		breakpoints: { name: string; min?: string; max?: string; columns: number; margin: string; gutter: string; container: string; section: string; navigation: string }[];
		proximity: { inside: string; between: string; groups: string; titleToContent: string; sections: { mobile: string; tablet: string; desktop: string } };
	};
};

/** The tokens of the repository, read when the manual is built: a change in `tokens/tokens.json` is a change of every page that reads this. */
export const tokens = source as unknown as FoundationTokens;

/** A font token the manual lists: its name as a CSS variable, the font stack it holds and the family a person reads first. */
export interface Voice {
	token: string;
	value: string;
	/** `IBM Plex Serif`: the first family of the stack, without quotes. */
	name: string;
}

/** The first family of a font stack, as it is read: `"IBM Plex Serif", Georgia, serif` is `IBM Plex Serif`. */
export const familyName = (stack: string): string => stack.split(',')[0].trim().replace(/^"|"$/g, '');

const reference = (input: FoundationTokens, written: string): string => {
	const found = written.match(/^\{([a-z]+)\}$/);
	return found ? input.type.families[found[1] as 'serif' | 'sans' | 'mono'] : written;
};

/** The three voices of Typography: Voice (`--font-title`), Interface (`--font-text`) and Code (`--font-mono`), with the stack each one holds. */
export function voices(input: FoundationTokens): Voice[] {
	const stacks = [
		{ token: '--font-title', value: reference(input, input.type.roles['font-title']) },
		{ token: '--font-text', value: reference(input, input.type.roles['font-text']) },
		{ token: '--font-mono', value: input.type.families.mono }
	];
	return stacks.map((one) => ({ ...one, name: familyName(one.value) }));
}

const variables: Record<string, string> = { 'font-title': 'var(--font-title)', 'font-text': 'var(--font-text)', serif: 'var(--font-serif)', sans: 'var(--font-sans)', mono: 'var(--font-mono)' };

/** `28/32`: the size and the line height of a style as the canvas writes them. */
export const sizeOf = (style: Pick<TextStyle, 'fontSize' | 'lineHeight'>): string => `${parseFloat(style.fontSize)}/${parseFloat(style.lineHeight)}`;

/** The CSS a sample takes for a style: its font, its size and line height (the phone ones when `phone`), its weight and its spacing. */
export function sample(style: TextStyle, phone = false): Record<string, string> {
	const [size, line] = phone && style.mobile ? style.mobile.split('/').map((one) => `${one}px`) : [style.fontSize, style.lineHeight];
	return {
		'font-family': variables[style.family],
		'font-size': size,
		'line-height': line,
		'font-weight': String(style.fontWeight),
		'font-style': style.fontStyle ?? 'normal',
		'letter-spacing': style.letterSpacing ?? 'normal',
		'font-variant-numeric': style.fontVariantNumeric ?? 'normal'
	};
}

/** The scales of Type scale, in the order the canvas gives them. */
export const scales = (input: FoundationTokens): { name: 'interface' | 'editorial' | 'data'; styles: TextStyle[] }[] => [
	{ name: 'interface', styles: input.type.interface },
	{ name: 'editorial', styles: input.type.editorial },
	{ name: 'data', styles: input.type.data }
];

/** The widest a phone is, from the first breakpoint of Layout: the sizes of the editorial scale that have a phone size take it under this. */
export const phoneMax = (input: FoundationTokens): string => input.layout.breakpoints[0].max!;

export interface Step {
	/** `space-4`, as the CSS variable is named without its dashes. */
	name: string;
	/** `16px`, as the token holds it. */
	value: string;
	px: number;
}

/** The steps of the space scale, in the order of the tokens: a new step of `tokens.json` is a new row. */
export const steps = (input: FoundationTokens): Step[] => input.spacing.map((one) => ({ name: one.name, value: one.value, px: parseFloat(one.value) }));

export interface Radius {
	/** `radius-card`, as the CSS variable is named without its dashes. */
	name: string;
	/** `card`: what the canvas calls it next to the number. */
	short: string;
	value: string;
	px: number;
	usage: string;
}

/** The five radii of the tokens, from the roundest to the least round, as the tokens list them. */
export const radii = (input: FoundationTokens): Radius[] =>
	input.radius.map((one) => ({ name: one.name, short: one.name.replace(/^radius-/, ''), value: one.value, px: parseFloat(one.value), usage: one.usage ?? '' }));

/**
 * The radius of a piece inside another: the one outside minus the margin, so the two curves run parallel. When that is not in the scale it is
 * the nearest one above it (28 with a margin of 16 asks for 12, which does not exist, and takes 16). The pill is never a nested one.
 */
export function nested(input: FoundationTokens, outer: string, margin: number): Radius {
	const scale = radii(input).filter((one) => one.short !== 'pill');
	const from = scale.find((one) => one.name === outer);
	if (!from) throw new Error(`There is no radius ${outer}`);
	const wanted = from.px - margin;
	const found = scale.filter((one) => one.px >= wanted).sort((a, b) => a.px - b.px)[0];
	return found ?? scale.sort((a, b) => a.px - b.px)[0];
}

export interface Breakpoint {
	name: string;
	/** `< 600`, `600–1023` or `≥ 1024`, as the canvas writes the width. */
	range: string;
	min?: number;
	max?: number;
	columns: number;
	margin: number;
	gutter: number;
	/** The width of the container in pixels, or `undefined` when it takes the whole width. */
	container?: number;
	section: number;
	navigation: string;
}

/** The breakpoints of Layout in the order of the tokens, with their sizes as numbers. */
export const breakpoints = (input: FoundationTokens): Breakpoint[] =>
	input.layout.breakpoints.map((one) => {
		const min = one.min ? parseFloat(one.min) : undefined;
		const max = one.max ? parseFloat(one.max) : undefined;
		return {
			name: one.name,
			range: min === undefined ? `< ${max! + 1}` : max === undefined ? `≥ ${min}` : `${min}–${max}`,
			min,
			max,
			columns: one.columns,
			margin: parseFloat(one.margin),
			gutter: parseFloat(one.gutter),
			container: one.container.endsWith('px') ? parseFloat(one.container) : undefined,
			section: parseFloat(one.section),
			navigation: one.navigation
		};
	});

/** The breakpoint a width falls in. */
export const breakpointOf = (input: FoundationTokens, width: number): Breakpoint => {
	const all = breakpoints(input);
	return all.find((one) => (one.min === undefined || width >= one.min) && (one.max === undefined || width <= one.max)) ?? all[0];
};

/** The four jumps of proximity, in pixels: they never change with the width, except the one between sections. */
export const proximity = (input: FoundationTokens) => {
	const given = input.layout.proximity;
	return { inside: parseFloat(given.inside), between: parseFloat(given.between), groups: parseFloat(given.groups), titleToContent: parseFloat(given.titleToContent), sections: { mobile: parseFloat(given.sections.mobile), tablet: parseFloat(given.sections.tablet), desktop: parseFloat(given.sections.desktop) } };
};

/** A duration in milliseconds: `150ms` is 150 and `4s` is 4000. */
export const milliseconds = (value: string): number => (value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000);

export interface MotionRow {
	/** The CSS variable, `--ease-out`; the toast holds two (`--toast-info`, `--toast-error`) and is read as `toast`. */
	token: string;
	/** What the token holds, as the canvas reads it: `cubic-bezier(.32,.72,0,1)`, `150ms`, `4s · 5s`. */
	value: string;
	usage: string;
}

/** The tokens of one group of motion, product or editorial, in the order of `tokens.json`. */
export const motionRows = (input: FoundationTokens, group: 'product' | 'editorial'): MotionRow[] =>
	input.motion[group].map((one) => ({ token: typeof one.value === 'object' ? one.name : `--${one.name}`, value: typeof one.value === 'object' ? Object.values(one.value).join(' · ') : String(one.value), usage: one.usage ?? '' }));

const curveNames = ['ease-out', 'ease-fold', 'ease-in', 'spring'];
const durationNames = ['motion-fast', 'motion-base', 'motion-exit', 'motion-slide'];
const find = (input: FoundationTokens, name: string) => {
	const one = input.motion.product.find((token) => token.name === name);
	if (!one) throw new Error(`There is no motion token ${name}`);
	return one;
};

/** The four curves the canvas compares, with the value each holds. */
export const curves = (input: FoundationTokens) => curveNames.map((name) => ({ name, value: String(find(input, name).value) }));

/** The durations of the states, the entrances and the long trips, with their milliseconds. */
export const durations = (input: FoundationTokens) => durationNames.map((name) => ({ name, value: String(find(input, name).value), ms: milliseconds(String(find(input, name).value)) }));

/** What `prefers-reduced-motion` asks: the displacement goes to 0 and every duration to 120 ms, and the bounce goes away. */
export const reduced = (input: FoundationTokens) => ({ move: parseFloat(input.motion.reduced.move), ms: milliseconds(input.motion.reduced.duration) });
