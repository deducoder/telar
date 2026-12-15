import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import OptionGroup from '../OptionGroup.svelte';

const options = [
	{ value: 'a', label: 'Mensual' },
	{ value: 'b', label: 'Anual' }
];

describe('a segmented OptionGroup with a name rendered on the server', () => {
	it('draws a real radio for each option, the chosen one checked, so a form sends it without JavaScript', () => {
		const body = render(OptionGroup, { props: { options, value: 'b', label: 'Plan', name: 'plan' } }).body;
		expect(body.match(/<input[^>]*type="radio"[^>]*>/g)).toHaveLength(2);
		expect(body).toMatch(/<input[^>]*name="plan"[^>]*value="b"[^>]*checked|<input[^>]*value="b"[^>]*name="plan"[^>]*checked|<input[^>]*checked[^>]*value="b"/);
		expect(body).not.toMatch(/type="hidden"/);
	});
});

describe('swatches and tiles with a name rendered on the server', () => {
	const colors = [
		{ value: 'red', label: 'Rojo', color: '#b3261e' },
		{ value: 'blue', label: 'Azul', color: '#1e3a8a' }
	];
	const fonts = [
		{ value: 'serif', label: 'Serif', sample: 'Aa' },
		{ value: 'sans', label: 'Sans', sample: 'Aa' }
	];

	it.each([
		['swatches', colors, 'blue', 't-swatch'],
		['tiles', fonts, 'sans', 't-tile']
	] as const)('draws a real radio for each of the %s, the chosen one checked, so a form sends it without JavaScript', (kind, options, value, piece) => {
		const body = render(OptionGroup, { props: { options: [...options], value, label: 'Grupo', kind, name: 'choice' } }).body;
		expect(body.match(/<input[^>]*type="radio"[^>]*>/g)).toHaveLength(2);
		expect(body.match(new RegExp(`<label[^>]*class="${piece}"`, 'g'))).toHaveLength(2);
		expect(body).toMatch(new RegExp(`<input[^>]*value="${value}"[^>]*checked`));
		expect(body).not.toMatch(/type="hidden"/);
		expect(body).not.toMatch(/<button/);
	});

	it('names each swatch for a screen reader, since it shows no text', () => {
		const body = render(OptionGroup, { props: { options: colors, value: 'red', label: 'Color', kind: 'swatches', name: 'color' } }).body;
		expect(body).toMatch(/<input[^>]*aria-label="Azul"/);
	});
});
