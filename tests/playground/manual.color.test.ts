import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { accentRows, listed, measure, modes, overprint, palette, roleContrast, show, takenBy, tokens, tone, type ColorTokens } from './manual/color/color';
import ColorRoles from './manual/pages/foundations/color-roles.svelte';
import { shareTheme, type useTheme } from './theme.svelte';

const here = fileURLToPath(new URL('.', import.meta.url));
const copy = (): ColorTokens => JSON.parse(JSON.stringify(tokens));
const role = (input: ColorTokens, name: string) => input.color.roles.find((one) => one.name === name)!;

describe('the colors of the manual are the tokens of the repository', () => {
	it('reads the value of every color token in both modes from tokens.json, and resolves a reference to its primitive', () => {
		const primitives = new Map([...tokens.color.brand, ...tokens.color.primitives].map((one) => [one.name, String(one.value)]));
		expect(tone(tokens, 'surface', 'light')).toMatchObject({ value: primitives.get('papel'), from: 'papel', color: true });
		expect(tone(tokens, 'surface', 'dark')).toMatchObject({ value: primitives.get('tinta'), from: 'tinta' });
		expect(tone(tokens, 'danger', 'dark')).toMatchObject({ value: '#f87171', color: true });
		expect(tone(tokens, 'elevation', 'dark').value).toBe('none');
		for (const token of [...tokens.color.brand, ...tokens.color.primitives]) for (const mode of modes) expect(tone(tokens, token.name, mode).value).toBe(token.value);
	});

	it('shows a new value of a token with no copy: the page follows the token, in the value and in the contrast', () => {
		const changed = copy();
		changed.color.brand.find((one) => one.name === 'papel')!.value = '#ffffff';
		changed.color.accents.find((one) => one.name === 'anil')!.light = '#000000';
		expect(tone(changed, 'surface', 'light').value).toBe('#ffffff');
		expect(palette(changed, 'light')['accent-tint']).not.toBe(palette(tokens, 'light')['accent-tint']);
		expect(roleContrast(changed, 'text', 'light')!.ratio).toBeGreaterThan(roleContrast(tokens, 'text', 'light')!.ratio);
		expect(accentRows(changed).find((one) => one.name === 'anil')!.value.light).toBe('#000000');
		expect(overprint(changed).find((one) => one.text === 'tinta' && one.ground === 'papel')!.ratio).toBeCloseTo(roleContrast(changed, 'text', 'light')!.ratio, 5);
	});

	it('lists every color token of the repository, so a new one is not left out of the manual', () => {
		const names = listed(tokens);
		for (const name of ['papel', 'carbon', 'surface', 'accent-tint', 'veil', 'shadow-float', 'tint-encino']) expect(names).toContain(name);
		expect(tokens.color.accents).toHaveLength(9);
	});

	it('never writes a color of its own: the pages and their pieces carry no hex literal', () => {
		const root = join(here, 'manual');
		const files = [...readdirSync(join(root, 'color')).map((file) => `color/${file}`), ...['brand-palette', 'ui-neutrals', 'color-roles', 'accent-palette'].map((page) => `pages/foundations/${page}.svelte`)];
		for (const file of files.filter((one) => existsSync(join(root, one)))) expect(readFileSync(join(root, file), 'utf8'), file).not.toMatch(/#[0-9a-f]{6}\b/i);
	});
});

describe('the contrast of a role with its background', () => {
	it('is the WCAG ratio of the values of the tokens, and says whether it reaches 4.5:1', () => {
		const text = roleContrast(tokens, 'text', 'light')!;
		expect(show(text.ratio)).toBe('17.1');
		expect(text).toMatchObject({ needed: 4.5, pass: true, foregroundName: 'text', backgroundName: 'surface' });
		expect(show(roleContrast(tokens, 'text-muted', 'light')!.ratio)).toBe('7.5');
		expect(show(roleContrast(tokens, 'text-muted', 'dark')!.ratio)).toBe('8.8');
		expect(show(roleContrast(tokens, 'on-accent', 'dark')!.ratio)).toBe('9.3');
		expect(roleContrast(tokens, 'line', 'light')).toBeUndefined();
	});

	it('reaches exactly the minimum or not, and a role that falls under it does not pass', () => {
		expect(measure('#000000', '#ffffff', 21).pass).toBe(true);
		expect(measure('#777777', '#ffffff', 4.5).pass).toBe(false);
		expect(measure('#767676', '#ffffff', 4.5).pass).toBe(true);
		const weak = copy();
		role(weak, 'text-muted').value = { light: '#b8b1a9', dark: '#514f4d' };
		expect(roleContrast(weak, 'text-muted', 'light')).toMatchObject({ pass: false, needed: 4.5 });
		expect(roleContrast(weak, 'text-muted', 'dark')!.pass).toBe(false);
	});

	it('asks the border of a control for 3:1, as the tokens do, and the text for what accessibility.contrast.text says', () => {
		expect(roleContrast(tokens, 'line-strong', 'light')).toMatchObject({ needed: 3, pass: true });
		const strict = copy();
		strict.accessibility.contrast.text = 21;
		expect(roleContrast(strict, 'text', 'light')!.pass).toBe(false);
	});

	it('passes every role with a contrast, in light and in dark, with the tokens as they are', () => {
		for (const mode of modes) for (const one of tokens.color.roles) expect(roleContrast(tokens, one.name, mode)?.pass ?? true, `${mode} ${one.name}`).toBe(true);
	});
});

describe('the accents and the brand colors', () => {
	it('measures every accent as the text that goes over it, over its tint and over the surfaces, in both modes', () => {
		const rows = accentRows(tokens);
		expect(rows.map((one) => one.name)).toEqual(tokens.color.accents.map((one) => one.name));
		for (const row of rows)
			for (const mode of modes) {
				for (const found of [row.onAccent[mode], row.overTint[mode], row.asText[mode].surface, row.asText[mode].surfaceAlt]) expect(found.pass, `${mode} ${row.name}`).toBe(true);
			}
		expect(show(rows.find((one) => one.name === 'anil')!.onAccent.light.ratio)).toBe('8.8');
	});

	it('allows only the pairs of the brand rule: over Papel the other four, and over those four only Papel, each one readable at any size', () => {
		const matrix = overprint(tokens);
		expect(matrix).toHaveLength(20);
		const cell = (text: string, ground: string) => matrix.find((one) => one.text === text && one.ground === ground)!;
		expect(show(cell('papel', 'tinta').ratio)).toBe('17.1');
		const allowed = matrix.filter((one) => one.allowed);
		expect(allowed.map((one) => `${one.text} over ${one.ground}`).sort()).toEqual(['anil', 'encino', 'teja', 'tinta'].flatMap((name) => [`${name} over papel`, `papel over ${name}`]).sort());
		for (const one of allowed) expect(one.ratio, `${one.text} over ${one.ground}`).toBeGreaterThanOrEqual(tokens.accessibility.contrast.text);
		// Teja over Tinta reaches 3:1, and the rule still leaves it out
		expect(cell('teja', 'tinta').allowed).toBe(false);
	});

	it('knows which roles take a primitive in each mode', () => {
		expect(takenBy(tokens, 'lino', 'light')).toEqual(['surface-alt', 'surface-inset']);
		expect(takenBy(tokens, 'carbon', 'dark')).toEqual(['surface-alt', 'surface-raised']);
	});
});

describe('the rule of the veil', () => {
	it('is told on the color roles page', () => {
		// Its links follow the theme that the frame of the manual shares
		const framed: Component = (out, props) => {
			shareTheme({ view: undefined } as ReturnType<typeof useTheme>);
			return ColorRoles(out, props);
		};
		const list = render(framed).body.match(/<ol class="rules[^"]*">([\s\S]*?)<\/ol>/)![1];
		const rules = [...list.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(([, item]) => item.replace(/<[^>]*>/g, ''));
		const veil = rules.find((rule) => rule.startsWith('Velo encima de una superficie'));
		expect(veil).toBeDefined();
		expect(veil).toContain('no se invierte dentro de una caja');
		expect(rules.some((rule) => rule.startsWith('Relleno distinto a su contenedor'))).toBe(false);
	});
});
