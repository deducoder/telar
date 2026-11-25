import source from '../../../../../tokens/tokens.json';

export type Mode = 'light' | 'dark';
export const modes: Mode[] = ['light', 'dark'];

/** How a person reads a mode on a page of the manual (the controls are in Spanish, as in the canvas). */
export const modeName = (mode: Mode): string => (mode === 'light' ? 'Claro' : 'Oscuro');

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

/** The CSS custom properties a sample takes for a style; its stylesheet turns them into the font, and into the phone size under the first breakpoint. */
export function sample(style: TextStyle): Record<string, string> {
	const [mobileSize, mobileLine] = style.mobile ? style.mobile.split('/').map((one) => `${one}px`) : [style.fontSize, style.lineHeight];
	return {
		'--s-family': variables[style.family],
		'--s-size': style.fontSize,
		'--s-line': style.lineHeight,
		'--s-m-size': mobileSize,
		'--s-m-line': mobileLine,
		'--s-weight': String(style.fontWeight),
		'--s-style': style.fontStyle ?? 'normal',
		'--s-spacing': style.letterSpacing ?? 'normal',
		'--s-numeric': style.fontVariantNumeric ?? 'normal'
	};
}
