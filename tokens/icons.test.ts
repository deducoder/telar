import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const base: { name: string; path: string }[] = tokens.icons.base;

describe('icon set', () => {
	it('has the icons of the state head (canvas v135)', () => {
		const names = base.map((icon) => icon.name);
		for (const name of ['mark_email_read', 'link_off', 'block', 'cloud_off']) expect(names, name).toContain(name);
	});

	it('has the gift icon of the reward stamps (canvas v136)', () => {
		expect(base.map((icon) => icon.name)).toContain('redeem');
	});

	it('has the camera that marks that a chosen photo can be changed, with no plus that weighs it to a side', () => {
		expect(base.map((icon) => icon.name)).toContain('photo_camera');
	});

	it('gives a warning the circle with an exclamation mark, which Material Symbols calls error, and an error the cross in a circle', () => {
		expect([tokens.icons.meanings.warning, tokens.icons.meanings.error]).toEqual(['error', 'cancel']);
		expect(base.map((icon) => icon.name)).toEqual(expect.arrayContaining(['error', 'cancel']));
	});

	it('has no icon twice and every icon has a path', () => {
		const names = base.map((icon) => icon.name);
		expect(new Set(names).size).toBe(names.length);
		for (const icon of base) expect(icon.path, icon.name).toMatch(/^[Mm][\d\s.,a-zA-Z-]+$/);
	});

	it('has the brand marks in icons.brand, one ink, from simple-icons (canvas v139)', () => {
		const brand: { name: string; viewBox: string; path: string; color: string; source: string }[] = tokens.icons.brand;
		expect(brand.map((icon) => icon.name)).toEqual(['whatsapp', 'instagram', 'facebook']);
		for (const icon of brand) {
			expect(icon.viewBox, icon.name).toBe('0 0 24 24');
			expect(icon.path, icon.name).toMatch(/^[Mm][\d\s.,a-zA-Z-]+$/);
			expect(icon.color, icon.name).toBe('currentColor');
			expect(icon.source, icon.name).toContain('CC0');
		}
	});
});
