import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { contrastFailures, minimum, ratio } from './contrast.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const real = () => JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const roleNamed = (tokens: any, name: string) => tokens.color.roles.find((role: { name: string }) => role.name === name);

describe('WCAG contrast of text and accents', () => {
	it('measures the known extremes', () => {
		expect(ratio('#000000', '#ffffff')).toBeCloseTo(21, 5);
		expect(ratio('#777777', '#777777')).toBeCloseTo(1, 5);
	});

	it('passes when every pair reaches its minimum, in light and in dark', () => {
		expect(contrastFailures(real())).toEqual([]);
	});

	it('fails a text and background pair under accessibility.contrast.text, naming the mode and the pair', () => {
		const tokens = real();
		roleNamed(tokens, 'text-muted').value = { light: '#b8b1a9', dark: '#514f4d' };
		const failures = contrastFailures(tokens);
		expect(failures.some((line) => line.startsWith('light: text-muted on surface is'))).toBe(true);
		expect(failures.some((line) => line.startsWith('dark: text-muted on surface is'))).toBe(true);
	});

	it('takes the large text minimum from largeTextFrom up', () => {
		const { contrast } = real().accessibility;
		expect(minimum(contrast, { size: 16 })).toBe(contrast.text);
		expect(minimum(contrast, { size: parseFloat(contrast.largeTextFrom) })).toBe(contrast.largeText);
		expect(minimum(contrast, { size: 40 })).toBe(contrast.largeText);
		expect(minimum(contrast, { icon: true })).toBe(contrast.largeText);
		expect(minimum(contrast)).toBe(contrast.text);
	});

	it('follows accessibility.contrast.text when it rises', () => {
		const tokens = real();
		tokens.accessibility.contrast.text = 21;
		expect(contrastFailures(tokens).length).toBeGreaterThan(0);
	});

	it('fails each of the nine accents whose value or tint does not reach the text minimum, in both modes', () => {
		for (const accent of real().color.accents) {
			const tokens = real();
			const edited = tokens.color.accents.find((candidate: { name: string }) => candidate.name === accent.name);
			edited.light = '#f0ebe5';
			edited.dark = '#25211e';
			const failures = contrastFailures(tokens);
			expect(failures.some((line) => line.startsWith(`light: accent:${accent.name} on surface is`)), `light ${accent.name}`).toBe(true);
			expect(failures.some((line) => line.startsWith(`dark: accent:${accent.name} on surface is`)), `dark ${accent.name}`).toBe(true);
		}
	});

	it('fails an accent whose tint is under the minimum while the accent itself passes', () => {
		const tokens = real();
		const accent = tokens.color.accents[0];
		accent.light = '#757575';
		const failures = contrastFailures(tokens);
		expect(failures.some((line) => line.includes(`accent:${accent.name} on accent:${accent.name} 12% over surface`))).toBe(true);
	});

	it('measures the pressed text button of danger, danger on its own tint at 16%', () => {
		const tokens = real();
		expect(contrastFailures(tokens)).toEqual([]);
		roleNamed(tokens, 'danger').value = { light: '#d03a3a', dark: '#f87171' };
		expect(contrastFailures(tokens).some((line) => line.startsWith('light: danger on danger 16% over surface is'))).toBe(true);
	});

	it('measures the tint of a status tag at 12%, as notice, toast and badge', () => {
		const tokens = real();
		roleNamed(tokens, 'warning').value = { light: '#a05a00', dark: '#ffb74d' };
		expect(contrastFailures(tokens).some((line) => line.includes('warning on warning 12% over surface (tag)'))).toBe(true);
	});

	it('gives the four colors of the code a value in light and in dark, each over 4.5:1 on the code block (surface-alt)', () => {
		const tokens = real();
		for (const name of ['code-keyword', 'code-tag', 'code-attr', 'code-string']) {
			const role = roleNamed(tokens, name);
			expect(role?.value, name).toEqual({ light: expect.stringMatching(/^#[0-9a-f]{6}$/i), dark: expect.stringMatching(/^#[0-9a-f]{6}$/i) });
			role.value = { light: '#d4cfca', dark: '#3b3733' };
			const failures = contrastFailures(tokens);
			expect(failures.some((line) => line.startsWith(`light: ${name} on surface-alt (code block) is`)), `light ${name}`).toBe(true);
			expect(failures.some((line) => line.startsWith(`dark: ${name} on surface-alt (code block) is`)), `dark ${name}`).toBe(true);
		}
	});
});
