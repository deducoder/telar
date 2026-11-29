type Paired = { light: string; dark: string };
type Token = { name: string; value: string | number | Paired };
type Contrast = { text: number; largeText: number; largeTextFrom: string };
type Tokens = {
	color: { brand: Token[]; primitives: Token[]; roles: Token[]; accents: { name: string; light: string; dark: string }[] };
	accessibility: { contrast: Contrast };
};

export type Mode = 'light' | 'dark';

/** A color of a pair: a role of tokens.json, or a role mixed over another one (`color-mix(in srgb, role percent%, over)`). */
type Spot = string | { role: string; percent: number; over: string };

/** How much a piece weighs: text of a size, or an icon that informs. Text below `largeTextFrom` needs the text minimum. */
type Weight = { size?: number; icon?: true };

export type Pair = { foreground: Spot; background: Spot; weight?: Weight; piece?: string };

const status = ['danger', 'success', 'warning', 'info'];
const surfaces = ['surface', 'surface-alt', 'surface-raised', 'surface-inset'];
const code = ['code-keyword', 'code-tag', 'code-attr', 'code-string'];

/** Percent of the status color that tints its own background, by piece: notice and toast 10 (warning 12), badge and tag 12. */
const tints: Record<string, (kind: string) => number> = {
	notice: (kind) => (kind === 'warning' ? 12 : 10),
	toast: (kind) => (kind === 'warning' ? 12 : 10),
	badge: () => 12,
	tag: () => 12,
};

/** The pairs of text and background that the canvas measures (14 Accessibility), in light and in dark. */
export function pairs(tokens: Tokens): Pair[] {
	const text = (foreground: Spot, background: Spot): Pair => ({ foreground, background });
	const accents = tokens.color.accents.map((accent) => accent.name);
	return [
		...['text', 'text-muted'].flatMap((foreground) => surfaces.map((background) => text(foreground, background))),
		...['surface', 'surface-raised'].map((background) => text('accent', background)),
		text('accent', { role: 'accent', percent: 12, over: 'surface' }),
		text('on-accent', 'accent'),
		text('on-accent', 'danger'),
		...status.flatMap((foreground) => ['surface', 'surface-raised'].map((background) => text(foreground, background))),
		...Object.entries(tints).flatMap(([piece, percent]) =>
			status.flatMap((kind) => {
				const tint = { role: kind, percent: percent(kind), over: 'surface' };
				return [
					{ ...text(kind, tint), piece },
					{ ...text('text', tint), piece },
				];
			}),
		),
		text('danger', { role: 'danger', percent: 16, over: 'surface' }),
		...code.map((name) => ({ ...text(name, 'surface-alt'), piece: 'code block' })),
		...accents.flatMap((name) => [text(`accent:${name}`, 'surface'), text(`accent:${name}`, { role: `accent:${name}`, percent: 12, over: 'surface' })]),
	];
}

const hex = (value: string): [number, number, number] => {
	const digits = value.replace('#', '');
	return [0, 2, 4].map((start) => parseInt(digits.slice(start, start + 2), 16)) as [number, number, number];
};

const luminance = (rgb: [number, number, number]) => {
	const [red, green, blue] = rgb.map((channel) => {
		const unit = channel / 255;
		return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** The WCAG contrast ratio between two `#rrggbb` colors. */
export function ratio(a: string, b: string): number {
	const [light, dark] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x);
	return (light + 0.05) / (dark + 0.05);
}

/** The minimum contrast of a piece: the text minimum, or the large one for a text of `largeTextFrom` or more and for an icon that informs. */
export function minimum(contrast: Contrast, weight: Weight = {}): number {
	const large = weight.icon || (weight.size !== undefined && weight.size >= parseFloat(contrast.largeTextFrom));
	return large ? contrast.largeText : contrast.text;
}

export function colors(tokens: Tokens, mode: Mode): Record<string, string> {
	const found: Record<string, string> = {};
	const all = [...tokens.color.brand, ...tokens.color.primitives, ...tokens.color.roles];
	const resolve = (value: string | number | Paired): string | undefined => {
		const text = typeof value === 'object' ? value[mode] : String(value);
		const reference = text.match(/^\{([a-z0-9-]+)\}$/);
		if (reference) {
			const target = all.find((token) => token.name === reference[1]);
			return target ? resolve(target.value) : undefined;
		}
		return /^#[0-9a-f]{6}$/i.test(text) ? text : undefined;
	};
	for (const token of all) {
		const color = resolve(token.value);
		if (color) found[token.name] = color;
	}
	for (const accent of tokens.color.accents) found[`accent:${accent.name}`] = accent[mode];
	return found;
}

export function mix(foreground: string, percent: number, background: string): string {
	const [a, b] = [hex(foreground), hex(background)];
	const channels = a.map((channel, index) => Math.round((channel * percent) / 100 + b[index] * (1 - percent / 100)));
	return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

/** What each pair of the canvas reaches, below its minimum, in light and in dark: one line for each. Empty when every pair passes. */
export function contrastFailures(tokens: Tokens): string[] {
	const { contrast } = tokens.accessibility;
	return (['light', 'dark'] as Mode[]).flatMap((mode) => {
		const palette = colors(tokens, mode);
		const spot = (value: Spot) => (typeof value === 'string' ? palette[value] : mix(palette[value.role], value.percent, palette[value.over]));
		const label = (value: Spot) => (typeof value === 'string' ? value : `${value.role} ${value.percent}% over ${value.over}`);
		return pairs(tokens).flatMap(({ foreground, background, weight, piece }) => {
			const [front, back] = [spot(foreground), spot(background)];
			if (!front || !back) return [`${mode}: ${label(foreground)} on ${label(background)} has no color`];
			const reached = ratio(front, back);
			const needed = minimum(contrast, weight);
			const where = piece ? ` (${piece})` : '';
			return reached < needed ? [`${mode}: ${label(foreground)} on ${label(background)}${where} is ${reached.toFixed(2)}, needs ${needed}`] : [];
		});
	});
}
