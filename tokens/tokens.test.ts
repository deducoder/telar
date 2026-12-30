import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));

describe('tokens.json from the canvas', () => {
	const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

	it('is the Telar tokens file of version 0.1.0', () => {
		expect(tokens.name).toBe('Telar');
		expect(tokens.version).toBe('0.1.0');
	});

	it('keeps the height of what is touched or written in, to be touched and with a mouse: the normal one, the small one and the one in a bar', () => {
		expect(tokens.size).toMatchObject({ control: { touch: '48px', mouse: '40px' }, controlSmall: { touch: '40px', mouse: '32px' }, controlBar: { touch: '44px', mouse: '40px' } });
	});

	it('has a light and a dark theme', () => {
		expect(tokens.color.themes.map((theme: { id: string }) => theme.id)).toEqual(['light', 'dark']);
	});

	it('does not declare --surface-float: a button over an image uses surface-raised', () => {
		const names = JSON.stringify(tokens);
		expect(names).not.toContain('surface-float');
		const css = readFileSync(join(here, '..', 'styles', 'telar.css'), 'utf8');
		expect(css).not.toContain('--surface-float');
		expect(css).toMatch(/\.t-iconbtn--float\{background:var\(--surface-raised\)/);
	});

	it('has the motion tokens of 12 Motion: ease-in, spring and the filter form of the elevation', () => {
		const product = Object.fromEntries(tokens.motion.product.map((t: { name: string; value: unknown }) => [t.name, t.value]));
		expect(product['ease-in']).toBe('cubic-bezier(.3,0,.8,.15)');
		expect(product['spring']).toMatch(/^linear\(0,0\.0216,.*,1\)$/);
		expect(tokens.motion.product.find((t: { name: string }) => t.name === 'ease-out').usage).toBe('Lo que entra.');
		const filter = tokens.elevation.find((t: { name: string }) => t.name === 'elevation-filter');
		expect(filter.value).toEqual({
			light: 'drop-shadow(0 1px 2px #1412100d) drop-shadow(0 6px 16px #1412100f)',
			dark: 'none'
		});
	});

	it('writes them to tokens.css, with the filter off in dark', () => {
		const css = readFileSync(join(here, '..', 'dist', 'tokens.css'), 'utf8');
		expect(css).toContain('--ease-in:cubic-bezier(.3,0,.8,.15);');
		expect(css).toMatch(/--spring:linear\(0,0\.0216,/);
		expect(css).toContain('--elevation-filter:drop-shadow(0 1px 2px #1412100d) drop-shadow(0 6px 16px #1412100f);');
		expect(css).toContain('--elevation-filter:none;');
	});
});
