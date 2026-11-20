type Paired = { light: string; dark: string };
type Token = { name: string; value: string | number | Paired };
type Tokens = {
	color: { brand: Token[]; primitives: Token[]; roles: Token[]; accents: { name: string; light: string; dark: string }[] };
	elevation: Token[];
	spacing: Token[];
	radius: Token[];
	size: Record<string, string>;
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

function defaults(tokens: Tokens): Variable[] {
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
		...Object.entries(tokens.size).map(([key, value]) => ({ name: `size-${kebab(key)}`, value })),
		...product,
		...lightValues(tokens.motion.editorial),
		...['serif', 'sans', 'mono'].map((family) => ({ name: `font-${family}`, value: String(tokens.type.families[family]) })),
		...Object.entries(tokens.type.roles).map(([name, value]) => ({ name, value: references(value).replace(/var\(--(serif|sans|mono)\)/g, 'var(--font-$1)') })),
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

/** One rule per accent: `data-accent` on a `.telar` element changes `--accent` and nothing else. */
const accentRules = (tokens: Tokens) =>
	tokens.color.accents
		.flatMap(({ name, light, dark }) => [
			block(`.telar[data-accent="${name}"]`, [{ name: 'accent', value: light }]),
			block(`.telar[data-theme="dark"][data-accent="${name}"]`, [{ name: 'accent', value: dark }]),
		])
		.join('');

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

/** The text of dist/tokens.css: one variable per token of tokens.json, the dark values of the color tokens apart. */
export function buildTokensCss(tokens: Tokens): string {
	return `/* Generated from tokens/tokens.json by tokens/build.ts. Do not edit by hand. */\n${block('.telar', defaults(tokens))}${accentRules(tokens)}${pairRules(tokens)}${block('.telar[data-theme="dark"]', darkValues(tokens))}`;
}
