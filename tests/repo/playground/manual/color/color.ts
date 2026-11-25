import { colors, mix, minimum, ratio, type Mode } from '../../../../../tokens/contrast.ts';
import source from '../../../../../tokens/tokens.json';

export type { Mode };
export const modes: Mode[] = ['light', 'dark'];

type Paired = { light: string; dark: string };
type Token = { name: string; value: string | number | Paired; usage?: string };
type Accent = { name: string; label: string; light: string; dark: string; brand: boolean; default: boolean; tint: { light: string; dark: string } };
/** What the manual reads of `tokens/tokens.json`: the color tokens and the contrast it asks for. */
export type ColorTokens = {
	color: { brand: Token[]; primitives: Token[]; roles: Token[]; accents: Accent[] };
	elevation: Token[];
	accessibility: { minWidth: string; textZoom: string; contrast: { text: number; largeText: number; largeTextFrom: string; controlBorder: number; focusRing: number } };
};

/** The tokens of the repository, read when the manual is built: a change in `tokens/tokens.json` is a change of every page that reads this. */
export const tokens = source as unknown as ColorTokens;

// The names of the tokens are ASCII, and the canvas writes them with their accent
const labels: Record<string, string> = { anil: 'Añil', 'anil-claro': 'Añil claro', carbon: 'Carbón', 'anil-tinte': 'Añil tinte', 'teja-tinte': 'Teja tinte', 'encino-tinte': 'Encino tinte', 'anil-tinte-noche': 'Añil tinte', 'teja-tinte-noche': 'Teja tinte', 'encino-tinte-noche': 'Encino tinte', ambar: 'Ámbar' };
/** The name a person reads for a color token: `anil-claro` is Añil claro. */
export const label = (name: string): string => labels[name] ?? name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ');

/** The value of a token in a mode, and the primitive it comes from when it is a reference (`{papel}`). */
export interface Tone {
	/** What is read: a `#rrggbb` when the token is a color of the palette, the written value otherwise (a shadow, `rgba(...)`). */
	value: string;
	/** The primitive or brand color this role takes, when it takes one. */
	from?: string;
	/** Whether `value` is a color that can be painted. */
	color: boolean;
}

const isColor = (value: string) => /^(#[0-9a-f]{6}|rgba?\([^)]*\))$/i.test(value);

/** Every color of the palette in a mode, by token name, with the accent tint of the role mixed. */
export function palette(input: ColorTokens, mode: Mode): Record<string, string> {
	const found = colors(input as never, mode);
	found['accent-tint'] = mix(found.accent, 12, found.surface);
	return found;
}

const all = (input: ColorTokens): Token[] => [...input.color.brand, ...input.color.primitives, ...input.color.roles, ...input.elevation];

/** The value of one token in a mode. */
export function tone(input: ColorTokens, name: string, mode: Mode): Tone {
	const token = all(input).find((one) => one.name === name);
	if (!token) throw new Error(`There is no token ${name}`);
	const written = typeof token.value === 'object' ? token.value[mode] : String(token.value);
	const reference = written.match(/^\{([a-z0-9-]+)\}$/);
	const found = palette(input, mode)[name];
	if (found) return { value: found, from: reference?.[1], color: true };
	return { value: written.replace(/\{([a-z0-9-]+)\}/g, '$1'), color: isColor(written) };
}

export interface Measure {
	/** The color that reads (the foreground) and the one it reads on. */
	foreground: string;
	background: string;
	ratio: number;
	needed: number;
	pass: boolean;
}

/** The pairs of the roles the canvas measures (03 Color roles): a role against `surface`, `on-accent` against `accent`, and the accent text on its tint. */
const against: Record<string, { foreground: string; background: string; border?: true }> = {
	text: { foreground: 'text', background: 'surface' },
	'text-muted': { foreground: 'text-muted', background: 'surface' },
	'line-strong': { foreground: 'line-strong', background: 'surface', border: true },
	accent: { foreground: 'accent', background: 'surface' },
	'on-accent': { foreground: 'on-accent', background: 'accent' },
	'accent-tint': { foreground: 'accent', background: 'accent-tint' },
	danger: { foreground: 'danger', background: 'surface' },
	success: { foreground: 'success', background: 'surface' },
	warning: { foreground: 'warning', background: 'surface' },
	info: { foreground: 'info', background: 'surface' },
};

/** The contrast of a color over another and whether it reaches `needed`. */
export function measure(foreground: string, background: string, needed: number): Measure {
	const reached = ratio(foreground, background);
	return { foreground, background, ratio: reached, needed, pass: reached >= needed };
}

/** The contrast of a role with its background in a mode, from the values of the tokens; none for a role that carries no text. */
export function roleContrast(input: ColorTokens, name: string, mode: Mode): (Measure & { foregroundName: string; backgroundName: string }) | undefined {
	const pair = against[name];
	if (!pair) return undefined;
	const colorsOf = palette(input, mode);
	const { contrast } = input.accessibility;
	const needed = pair.border ? contrast.controlBorder : minimum(contrast);
	return { ...measure(colorsOf[pair.foreground], colorsOf[pair.background], needed), foregroundName: pair.foreground, backgroundName: pair.background };
}

/** The label of a ratio, as the canvas writes it: `8.8`. */
export const show = (value: number): string => value.toFixed(1);

/** What a brand color can say over another: any text (4.5), a large text or an icon (3), or nothing. */
export function overprint(input: ColorTokens): { text: string; ground: string; ratio: number; verdict: 'AA' | '24 px+' | 'No' }[] {
	const light = palette(input, 'light');
	const { contrast } = input.accessibility;
	const names = input.color.brand.map((color) => color.name);
	return names.flatMap((text) =>
		names
			.filter((ground) => ground !== text)
			.map((ground) => {
				const reached = ratio(light[text], light[ground]);
				return { text, ground, ratio: reached, verdict: reached >= contrast.text ? ('AA' as const) : reached >= contrast.largeText ? ('24 px+' as const) : ('No' as const) };
			}),
	);
}

export interface AccentRow {
	name: string;
	label: string;
	brand: boolean;
	default: boolean;
	/** The accent in each mode, with the contrast of the text that goes over it (Papel in light, Tinta in dark). */
	value: Record<Mode, string>;
	onAccent: Record<Mode, Measure>;
	tint: Record<Mode, string>;
	/** The accent as text over its own tint. */
	overTint: Record<Mode, Measure>;
	/** The accent as text over `surface` and `surface-alt`. */
	asText: Record<Mode, { surface: Measure; surfaceAlt: Measure }>;
}

export function accentRows(input: ColorTokens): AccentRow[] {
	const { text } = input.accessibility.contrast;
	const both = <T>(make: (mode: Mode) => T): Record<Mode, T> => ({ light: make('light'), dark: make('dark') });
	return input.color.accents.map((accent) => ({
		name: accent.name,
		label: accent.label,
		brand: accent.brand,
		default: accent.default,
		value: both((mode) => accent[mode]),
		onAccent: both((mode) => measure(accent[mode], palette(input, mode)['on-accent'], text)),
		tint: both((mode) => accent.tint[mode]),
		overTint: both((mode) => measure(accent[mode], accent.tint[mode], text)),
		asText: both((mode) => ({ surface: measure(accent[mode], palette(input, mode).surface, text), surfaceAlt: measure(accent[mode], palette(input, mode)['surface-alt'], text) })),
	}));
}

/** Every token the manual lists under color, by name: the test that no token is left out reads this. */
export const listed = (input: ColorTokens): string[] => [...input.color.brand, ...input.color.primitives, ...input.color.roles, ...input.elevation].map((token) => token.name);

/** The roles that take a color of the palette in a mode: `lino` is what `surface-alt` and `surface-inset` take in light. */
export const takenBy = (input: ColorTokens, name: string, mode: Mode): string[] =>
	input.color.roles.filter((role) => tone(input, role.name, mode).from === name).map((role) => role.name);
