type Paired = { light: string; dark: string };
/** A size that changes with how the screen is used. */
type Sized = { touch: string; mouse: string };
type Token = { name: string; value: string | number | Paired };
type Tokens = {
	color: { brand: Token[]; primitives: Token[]; roles: Token[]; accents: { name: string; light: string; dark: string }[] };
	elevation: Token[];
	spacing: Token[];
	radius: Token[];
	size: Record<string, string | Sized>;
	states: { amounts?: Token[] };
	motion: { product: Token[]; editorial: Token[] };
	type: { families: Record<string, unknown>; roles: Record<string, string>; pairs: { dataType: string | null; title: string; text: string; fontSynthesis?: string }[] };
};

/** A declaration of tokens.css: a custom property by default, or a plain CSS property when `property` is set. */
type Variable = { name: string; value: string; property?: true };

/** `{papel}` in a token value is a reference to another token: it becomes `var(--papel)`. */
function references(value: string): string {
	return value.replace(/\{([a-z0-9-]+)\}/g, 'var(--$1)');
}

const kebab = (text: string) => text.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function lightValues(tokens: Token[]): Variable[] {
	return tokens.map(({ name, value }) => ({
		name,
		value: references(typeof value === 'object' ? value.light : String(value)),
	}));
}

/** A window of 1024 or more that is used with a mouse. Whoever needs it elsewhere writes it again: a variable cannot be read in a condition. */
const WITH_MOUSE = '(min-width:1024px) and (hover:hover) and (pointer:fine)';
const mouseValues = (tokens: Tokens): Variable[] => Object.entries(tokens.size).flatMap(([key, value]) => (typeof value === 'string' ? [] : [{ name: `size-${kebab(key)}`, value: value.mouse }]));

/** The amounts of the states. A piece with the ground of rest adds hover or press to it: those two are the sum, never written in tokens.json. */
function stateValues(amounts?: Token[]): Variable[] {
	// The guard of the API also reads the tokens of the last version, which kept no amounts before v0.16.0
	if (!amounts) return [];
	const percent = (name: string) => Number.parseFloat(String(amounts.find((one) => one.name === name)!.value));
	const sum = (state: string) => ({ name: `state-rest-${state}`, value: `${percent('rest') + percent(state)}%` });
	return [...lightValues(amounts).map(({ name, value }) => ({ name: `state-${name}`, value })), sum('hover'), sum('press')];
}

function defaults(tokens: Tokens, aliases: Record<string, string>): Variable[] {
	const product = tokens.motion.product.flatMap((token) =>
		token.name === 'toast'
			? Object.entries(token.value as Record<string, string>).map(([kind, seconds]) => ({ name: `toast-${kind}`, value: seconds }))
			: lightValues([token]),
	);
	return [
		...lightValues(tokens.color.brand),
		...lightValues(tokens.color.primitives),
		...lightValues(tokens.color.roles),
		...lightValues(tokens.elevation),
		...lightValues(tokens.spacing),
		...lightValues(tokens.radius),
		...Object.entries(tokens.size).map(([key, value]) => ({ name: `size-${kebab(key)}`, value: typeof value === 'string' ? value : value.touch })),
		...stateValues(tokens.states.amounts),
		...product,
		...lightValues(tokens.motion.editorial),
		...['serif', 'sans', 'mono'].map((family) => ({ name: `font-${family}`, value: String(tokens.type.families[family]) })),
		...Object.entries(tokens.type.roles).map(([name, value]) => ({ name, value: references(value).replace(/var\(--(serif|sans|mono)\)/g, 'var(--font-$1)') })),
		// A deprecated token is its replacement for one version: it takes the value the replacement has where it is read, in light and in dark
		...Object.entries(aliases).map(([old, replacement]) => ({ name: old.replace(/^--/, ''), value: `var(${replacement})` })),
	];
}

/** The tokens that have a dark value of their own: the ones whose value is a light and dark pair. */
function darkValues(tokens: Tokens): Variable[] {
	return [...tokens.color.brand, ...tokens.color.primitives, ...tokens.color.roles, ...tokens.elevation]
		.filter((token) => typeof token.value === 'object')
		.map(({ name, value }) => ({ name, value: references((value as Paired).dark) }));
}

const block = (selector: string, variables: Variable[]) =>
	`${selector}{\n${variables.map(({ name, value, property }) => `  ${property ? '' : '--'}${name}:${value};`).join('\n')}\n}\n`;

/** The tokens that have a light value of their own, for a light `.telar` inside a dark one. */
function lightPairedValues(tokens: Tokens): Variable[] {
	return [...tokens.color.brand, ...tokens.color.primitives, ...tokens.color.roles, ...tokens.elevation]
		.filter((token) => typeof token.value === 'object')
		.map(({ name, value }) => ({ name, value: references((value as Paired).light) }));
}

/**
 * The places where a `.telar` is dark. A `.telar` with no `data-theme` of its own takes the mode of the nearest
 * ancestor that has one and, with none, follows the system; a `data-theme` of its own always wins.
 * Only one level of a light element inside a dark one is told apart from the dark around it.
 */
const OWN_DARK = '.telar[data-theme="dark"]';
const INHERITS_DARK = '[data-theme="dark"] .telar:not([data-theme])';
const FOLLOWS_SYSTEM_DARK = '.telar:not([data-theme]):not([data-theme] *)';
const INHERITS_LIGHT_INSIDE_DARK = '[data-theme="dark"] [data-theme="light"] .telar:not([data-theme])';

/** One rule per accent for a mode: `data-accent` on a `.telar` element changes `--accent` and nothing else. */
const accentRulesFor = (tokens: Tokens, selector: string, mode: 'light' | 'dark') =>
	tokens.color.accents.map((accent) => block(`${selector}[data-accent="${accent.name}"]`, [{ name: 'accent', value: accent[mode] }])).join('');

const accentRules = (tokens: Tokens) => {
	const media = (selector: string) => accentRulesFor(tokens, selector, 'dark');
	return [
		accentRulesFor(tokens, '.telar', 'light'),
		accentRulesFor(tokens, OWN_DARK, 'dark'),
		media(INHERITS_DARK),
		`@media (prefers-color-scheme:dark){\n${media(FOLLOWS_SYSTEM_DARK)}}\n`,
		accentRulesFor(tokens, INHERITS_LIGHT_INSIDE_DARK, 'light'),
	].join('');
};

/** One rule per pair chosen with `data-type`: it changes the title and text families, plus the font synthesis of a pair that has no italic, and nothing else. Sobria has no attribute: it is the default of `.telar`. */
const pairRules = (tokens: Tokens) =>
	tokens.type.pairs
		.filter(({ dataType }) => dataType)
		.map(({ dataType, title, text, fontSynthesis }) =>
			block(`.telar[data-type="${dataType}"]`, [
				{ name: 'font-title', value: title },
				{ name: 'font-text', value: text },
				...(fontSynthesis ? [{ name: 'font-synthesis', value: fontSynthesis, property: true as const }] : []),
			]),
		)
		.join('');

/** The text of dist/tokens.css: one variable per token of tokens.json, the dark values of the color tokens apart, and one per deprecated token (`aliases`: the old name and the one that replaces it, with their `--`). */
export function buildTokensCss(tokens: Tokens, aliases: Record<string, string> = {}): string {
	const dark = darkValues(tokens);
	return `/* Generated from tokens/tokens.json by tokens/build.ts. Do not edit by hand. */\n${block('.telar', defaults(tokens, aliases))}@media ${WITH_MOUSE}{\n${block('.telar', mouseValues(tokens))}}\n${pairRules(tokens)}${block(OWN_DARK, dark)}${block(INHERITS_DARK, dark)}@media (prefers-color-scheme:dark){\n${block(FOLLOWS_SYSTEM_DARK, dark)}}\n${block(INHERITS_LIGHT_INSIDE_DARK, lightPairedValues(tokens))}${accentRules(tokens)}`;
}
