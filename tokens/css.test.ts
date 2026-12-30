import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { writeTokensCss } from './build.ts';
import { readAliases } from './build.ts';
import { buildTokensCss } from './css.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const temporary: string[] = [];

function repositoryWithTokens(): string {
	const dir = mkdtempSync(join(tmpdir(), 'telar-tokens-'));
	temporary.push(dir);
	mkdirSync(join(dir, 'tokens'));
	cpSync(join(here, 'tokens.json'), join(dir, 'tokens', 'tokens.json'));
	return dir;
}

/** The name of every token of tokens.json, listed here on its own so the test does not depend on the generator. */
function tokenNames(tokens: any): string[] {
	const named = (list: { name: string }[]) => list.map((token) => token.name);
	return [
		...named(tokens.color.brand),
		...named(tokens.color.primitives),
		...named(tokens.color.roles),
		...named(tokens.elevation),
		...named(tokens.spacing),
		...named(tokens.radius),
		...named(tokens.motion.product).filter((name) => name !== 'toast'),
		'toast-info',
		'toast-error',
		...named(tokens.motion.editorial),
		...Object.keys(tokens.size).map((key) => `size-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`),
		'font-serif',
		'font-sans',
		'font-mono',
		'font-title',
		'font-text',
	];
}

function generated(): string {
	const dir = repositoryWithTokens();
	writeTokensCss(dir);
	return readFileSync(join(dir, 'dist', 'tokens.css'), 'utf8');
}

/** The variables of the block that starts with `selector`, as `name -> value`. */
function variablesOf(css: string, selector: string): Record<string, string> {
	const start = css.indexOf(`${selector}{`);
	if (start === -1) return {};
	const body = css.slice(start + selector.length + 1, css.indexOf('}', start));
	return Object.fromEntries([...body.matchAll(/--([a-z0-9-]+):([^;]+);/g)].map((match) => [match[1], match[2]]));
}

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('tokens.css generated from tokens.json', () => {
	it('is written to dist/tokens.css with one variable per token', () => {
		const dir = repositoryWithTokens();
		writeTokensCss(dir);
		const css = readFileSync(join(dir, 'dist', 'tokens.css'), 'utf8');
		const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
		const missing = tokenNames(tokens).filter((name) => !new RegExp(`(^|[\\s;{])--${name}:`).test(css));
		expect(missing).toEqual([]);
	});
});

describe('light and dark values of a color token', () => {
	const light = () => variablesOf(generated(), '.telar');
	const dark = () => variablesOf(generated(), '.telar[data-theme="dark"]');

	it('gives a role its light value by default and its dark value under data-theme="dark"', () => {
		expect(light().surface).toBe('var(--papel)');
		expect(dark().surface).toBe('var(--tinta)');
		expect(light().text).toBe('var(--tinta)');
		expect(dark().text).toBe('var(--papel)');
	});

	it('does the same with the colors that are literal values', () => {
		expect(light().danger).toBe('#b91c1c');
		expect(dark().danger).toBe('#f87171');
	});

	it('does the same with elevation and shadow-float', () => {
		expect(light().elevation).toBe('0 1px 2px #1412100d, 0 6px 16px #1412100f');
		expect(dark().elevation).toBe('none');
		expect(dark()['shadow-float']).toBe('0 8px 24px rgba(0,0,0,.5)');
	});
});

describe('tokens with a single value', () => {
	const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
	const single: Record<string, string> = {
		...Object.fromEntries([...tokens.spacing, ...tokens.radius].map((token: { name: string; value: string }) => [token.name, token.value])),
		'size-touch-min': tokens.size.touchMin,
		'size-control': tokens.size.control.touch,
		'size-control-small': tokens.size.controlSmall.touch,
		'size-control-bar': tokens.size.controlBar.touch,
		...Object.fromEntries(
			[...tokens.motion.product, ...tokens.motion.editorial]
				.filter((token: { value: unknown }) => typeof token.value !== 'object')
				.map((token: { name: string; value: string | number }) => [token.name, String(token.value)]),
		),
	};

	it('has the same value in both modes: written once, by default, and never under data-theme="dark"', () => {
		const css = generated();
		const light = variablesOf(css, '.telar');
		const dark = variablesOf(css, '.telar[data-theme="dark"]');
		expect(Object.keys(single).length).toBeGreaterThan(30);
		for (const [name, value] of Object.entries(single)) {
			expect(light[name], name).toBe(value);
			expect(dark[name], name).toBeUndefined();
		}
	});
});

describe('the sizes with a mouse', () => {
	it('are written once, for a window of 1024 or more that is used with one', () => {
		const css = generated();
		const [, body] = /@media \(min-width:1024px\) and \(hover:hover\) and \(pointer:fine\)\{\n\.telar\{\n([^}]*)\}\n\}/.exec(css) ?? [];
		expect(body?.trim().split(/\s+/)).toEqual(['--size-control:40px;', '--size-control-small:32px;', '--size-control-bar:40px;']);
		expect(css.match(/--size-control:/g)).toHaveLength(2);
	});
});

describe('the amounts of the states', () => {
	const states = () => Object.fromEntries(Object.entries(variablesOf(generated(), '.telar')).filter(([name]) => name.startsWith('state-') && name !== 'state-to'));

	it('gives each one its variable, and to a piece with a ground of its own what it has pointed at and pressed', () => {
		expect(states()).toEqual({
			'state-rest': '5%',
			'state-hover': '6%',
			'state-press': '12%',
			'state-rest-hover': '11%',
			'state-rest-press': '17%',
			'state-strong-hover': '25%',
			'state-strong-press': '45%',
			'state-danger-hover': '8%',
			'state-danger-press': '16%',
			'state-selected': '12%',
			'state-disabled': '0.5',
		});
	});

	it('keeps in tokens.json each amount once: the two sums are not written there', () => {
		const { amounts } = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8')).states;
		expect(amounts.map((one: { name: string }) => one.name)).not.toEqual(expect.arrayContaining([expect.stringMatching(/rest-/)]));
	});

	it('writes them once, for the two modes and every accent', () => {
		expect(generated().match(/--state-hover:/g)).toHaveLength(1);
	});
});

describe('dist/tokens.css in the repository', () => {
	it('is what the script generates from tokens.json', () => {
		const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
		const committed = readFileSync(join(here, '..', 'dist', 'tokens.css'), 'utf8');
		expect(committed).toBe(buildTokensCss(tokens, readAliases(join(here, '..'))));
	});
});

describe('buildTokensCss with edited tokens', () => {
	const real = () => JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

	it('writes a deprecated token as the token that replaces it, so it takes the same value in light and in dark', () => {
		const css = buildTokensCss(real(), { '--surface-old': '--surface' });
		expect(variablesOf(css, '.telar')['surface-old']).toBe('var(--surface)');
		expect(variablesOf(css, '.telar[data-theme="dark"]')['surface-old']).toBeUndefined();
	});

	it('writes nothing for a token that is not deprecated', () => {
		expect(buildTokensCss(real())).toBe(buildTokensCss(real(), {}));
		expect(buildTokensCss(real())).not.toContain('surface-old');
	});

	it('writes the dark value of a brand or primitive color that has a light and dark pair', () => {
		const tokens = real();
		tokens.color.primitives[0].value = { light: '#111111', dark: '#222222' };
		const css = buildTokensCss(tokens);
		expect(variablesOf(css, '.telar')[tokens.color.primitives[0].name]).toBe('#111111');
		expect(variablesOf(css, '.telar[data-theme="dark"]')[tokens.color.primitives[0].name]).toBe('#222222');
	});

	it('turns every family in a type role into its font variable', () => {
		const tokens = real();
		tokens.type.roles = { 'font-title': '{serif}, {mono}' };
		expect(variablesOf(buildTokensCss(tokens), '.telar')['font-title']).toBe('var(--font-serif), var(--font-mono)');
	});
});

describe('accents applied with data-accent', () => {
	const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
	const accents: { name: string; light: string; dark: string }[] = tokens.color.accents;

	it('gives .telar[data-accent] the light value of each of the nine accents', () => {
		const css = generated();
		expect(accents).toHaveLength(9);
		for (const { name, light } of accents) {
			expect(variablesOf(css, `.telar[data-accent="${name}"]`), name).toEqual({ accent: light });
		}
	});

	it('gives .telar[data-theme="dark"][data-accent] the dark value of each of the nine accents', () => {
		const css = generated();
		for (const { name, dark } of accents) {
			expect(variablesOf(css, `.telar[data-theme="dark"][data-accent="${name}"]`), name).toEqual({ accent: dark });
		}
	});

	it('falls back to the default accent when data-accent is absent or unknown: no rule matches it, so .telar keeps its own', () => {
		const css = generated();
		const defaultAccent = accents.find((accent: any) => accent.default)!;
		expect(defaultAccent.name).toBe('anil');
		expect(variablesOf(css, '.telar').accent).toBe(`var(--${defaultAccent.name})`);
		expect(variablesOf(css, '.telar[data-theme="dark"]').accent).toBe(`var(--${defaultAccent.name}-claro)`);
		const selectors = [...css.matchAll(/\.telar[^{]*data-accent="([^"]*)"[^{]*\{/g)].map((match) => match[1]);
		// Each accent is written for the five places a .telar can be: light, dark of its own, dark inherited, dark of the system and light inside dark
		expect(selectors.sort()).toEqual(accents.flatMap((accent) => Array(5).fill(accent.name)).sort());
	});

	it('changes only --accent: the other variables, accent-tint among them, follow it from .telar', () => {
		const css = generated();
		const rules = [...css.matchAll(/\.telar[^{]*data-accent="[^"]*"[^{]*\{([^}]*)\}/g)];
		expect(rules).toHaveLength(accents.length * 5);
		for (const [, body] of rules) expect(body.trim()).toMatch(/^--accent:[^;]+;$/);
		expect(variablesOf(css, '.telar')['accent-tint']).toBe('color-mix(in srgb, var(--accent) 12%, var(--surface))');
	});
});

describe('the mode of a .telar with no data-theme of its own', () => {
	const own = () => variablesOf(generated(), '.telar[data-theme="dark"]');

	it('takes the dark values of the nearest ancestor that has data-theme="dark"', () => {
		expect(variablesOf(generated(), '[data-theme="dark"] .telar:not([data-theme])')).toEqual(own());
	});

	it('takes the dark values of the system when no ancestor has a data-theme, inside prefers-color-scheme', () => {
		const css = generated();
		const media = css.slice(css.indexOf('@media (prefers-color-scheme:dark){'));
		expect(variablesOf(media, '.telar:not([data-theme]):not([data-theme] *)')).toEqual(own());
		expect(css).not.toMatch(/\.telar\{[^}]*\}\s*@media \(prefers-color-scheme:dark\)\{\s*\.telar\{/);
	});

	it('takes the light values again for a .telar with no data-theme inside a light element inside a dark one', () => {
		const light = variablesOf(generated(), '[data-theme="dark"] [data-theme="light"] .telar:not([data-theme])');
		const base = variablesOf(generated(), '.telar');
		for (const [name, value] of Object.entries(light)) expect(base[name], name).toBe(value);
	});
});

describe('type pairs applied with data-type', () => {
	const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
	const pairs: { name: string; dataType: string | null; default?: boolean; title: string; text: string }[] = tokens.type.pairs;
	const chosen = pairs.filter((pair) => pair.dataType);

	it('gives .telar[data-type] the title and text families of each pair that has a data-type', () => {
		const css = generated();
		expect(pairs).toHaveLength(6);
		expect(chosen).toHaveLength(5);
		for (const { dataType, title, text } of chosen) {
			expect(variablesOf(css, `.telar[data-type="${dataType}"]`), dataType!).toEqual({ 'font-title': title, 'font-text': text });
		}
	});

	it('keeps Sobria by default and applies a pair only inside its own .telar element', () => {
		const css = generated();
		const sobria = pairs.find((pair) => pair.default)!;
		expect(sobria.dataType).toBeNull();
		expect(variablesOf(css, '.telar')['font-title']).toBe('var(--font-serif)');
		expect(variablesOf(css, '.telar')['font-text']).toBe('var(--font-sans)');
		expect(variablesOf(css, '.telar[data-theme="dark"]')['font-title']).toBeUndefined();
		const selectors = [...css.matchAll(/([^{}]*data-type[^{}]*)\{/g)].map((match) => match[1].trim());
		expect(selectors.sort()).toEqual(chosen.map((pair) => `.telar[data-type="${pair.dataType}"]`).sort());
	});

	it('adds font-synthesis from the pair that has fontSynthesis, as Moderna does, and to no other', () => {
		const css = generated();
		const withSynthesis = pairs.filter((pair: any) => pair.fontSynthesis);
		expect(withSynthesis.map((pair) => pair.name)).toEqual(['moderna']);
		const rule = (dataType: string) => css.slice(css.indexOf(`.telar[data-type="${dataType}"]{`), css.indexOf('}', css.indexOf(`.telar[data-type="${dataType}"]{`)));
		expect(rule('outfit')).toContain('font-synthesis:none;');
		for (const { dataType } of chosen.filter((pair) => pair.dataType !== 'outfit')) expect(rule(dataType!), dataType!).not.toContain('font-synthesis');
	});
});
