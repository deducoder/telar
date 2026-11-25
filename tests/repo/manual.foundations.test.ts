import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { familyName, modes, phoneMax, sample, scales, sizeOf, steps, tokens, voices, type FoundationTokens } from './playground/manual/foundations/foundations';

const here = fileURLToPath(new URL('.', import.meta.url));
const copy = (): FoundationTokens => JSON.parse(JSON.stringify(tokens));

describe('the type of the manual is the tokens of the repository', () => {
	it('reads the three voices with the font stack each one holds, resolving the role to its family', () => {
		const found = voices(tokens);
		expect(found.map((one) => one.token)).toEqual(['--font-title', '--font-text', '--font-mono']);
		expect(found[0].value).toBe(tokens.type.families.serif);
		expect(found[1].value).toBe(tokens.type.families.sans);
		expect(found[2].value).toBe(tokens.type.families.mono);
		expect(found.map((one) => one.name)).toEqual(['IBM Plex Serif', 'IBM Plex Sans', 'IBM Plex Mono']);
		expect(familyName('"Fraunces", Georgia, serif')).toBe('Fraunces');
	});

	it('shows a new family of a token with no copy: the page follows the token', () => {
		const changed = copy();
		changed.type.families.serif = '"Fraunces", Georgia, serif';
		expect(voices(changed)[0]).toMatchObject({ value: '"Fraunces", Georgia, serif', name: 'Fraunces' });
		expect(modes).toEqual(['light', 'dark']);
	});

	it('never writes a color or a font of its own: the pages and their pieces carry no hex literal and no family name in their code', () => {
		const root = join(here, 'playground/manual');
		const files = ['foundations/Modes.svelte', 'foundations/foundations.ts', 'foundations/Sample.svelte', 'pages/foundations/typography.svelte', 'pages/foundations/type-scale.svelte', 'pages/foundations/space.svelte'];
		for (const file of files.filter((one) => existsSync(join(root, one)))) {
			const code = readFileSync(join(root, file), 'utf8').replace(/<\/?code>/g, '');
			expect(code, file).not.toMatch(/#[0-9a-f]{6}\b/i);
			expect(code.replace(/^.*(?:lede=|<p>|<li>|Plex).*$/gm, ''), file).not.toMatch(/"IBM Plex (Serif|Sans|Mono)"/);
		}
	});
});

describe('the type scale of the manual is the tokens of the repository', () => {
	const style = (name: string) => scales(tokens).flatMap((scale) => scale.styles).find((one) => one.name === name)!;

	it('reads the three scales of the tokens in order and writes each size as the canvas does: size and line height', () => {
		expect(scales(tokens).map((scale) => [scale.name, scale.styles.length])).toEqual([['interface', 8], ['editorial', 7], ['data', 3]]);
		expect(sizeOf(style('screen-title'))).toBe('28/32');
		expect(sizeOf(style('display'))).toBe('72/76');
		expect(sizeOf(style('table-head'))).toBe('14/20');
	});

	it('sets a sample in the font of its voice, with its size, its weight and its spacing, and in the phone size when the style has one', () => {
		expect(sample(style('screen-title'))).toMatchObject({ 'font-family': 'var(--font-title)', 'font-size': '28px', 'line-height': '32px', 'font-weight': '400' });
		expect(sample(style('figure'))).toMatchObject({ 'font-family': 'var(--font-text)', 'font-weight': '500', 'font-variant-numeric': 'tabular-nums' });
		expect(sample(style('display'), true)).toMatchObject({ 'font-family': 'var(--font-serif)', 'font-size': '44px', 'line-height': '48px', 'letter-spacing': '-1px' });
		expect(sample(style('display-italic'))['font-style']).toBe('italic');
		expect(sample(style('subtitle'), true)['font-size']).toBe('24px');
		expect(sample(style('code'))['font-family']).toBe('var(--font-mono)');
	});

	it('shows a new size of a token with no copy, and takes the width of a phone from the first breakpoint of Layout', () => {
		const changed = copy();
		changed.type.interface[0].fontSize = '30px';
		changed.layout.breakpoints[0].max = '479px';
		expect(sample(changed.type.interface[0])['font-size']).toBe('30px');
		expect(sizeOf(changed.type.interface[0])).toBe('30/32');
		expect(phoneMax(tokens)).toBe('599px');
		expect(phoneMax(changed)).toBe('479px');
	});
});

describe('the space of the manual is the tokens of the repository', () => {
	it('reads every step of the scale with its token name and its value in pixels, in order', () => {
		expect(steps(tokens).map((one) => [one.name, one.px])).toEqual([['space-1', 4], ['space-2', 8], ['space-3', 12], ['space-4', 16], ['space-6', 24], ['space-8', 32], ['space-10', 40], ['space-12', 48], ['space-16', 64], ['space-20', 80], ['space-24', 96], ['space-40', 160]]);
		expect(steps(tokens).every((one) => one.px % 4 === 0)).toBe(true);
	});

	it('shows a new step and a new value of a token with no copy: the page follows the token', () => {
		const changed = copy();
		changed.spacing.find((one) => one.name === 'space-4')!.value = '20px';
		changed.spacing.push({ name: 'space-48', value: '192px' });
		expect(steps(changed).find((one) => one.name === 'space-4')).toMatchObject({ value: '20px', px: 20 });
		expect(steps(changed)).toHaveLength(13);
	});
});
