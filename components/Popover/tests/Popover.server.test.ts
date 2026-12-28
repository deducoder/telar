// @vitest-environment node
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import Own from './Own.test.svelte';

describe('Popover rendered on the server', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	const error = vi.spyOn(console, 'error').mockImplementation(() => {});
	beforeEach(() => void (warn.mockClear(), error.mockClear()));
	afterEach(() => {
		expect(warn).not.toHaveBeenCalled();
		expect(error).not.toHaveBeenCalled();
	});
	const drawn = (props = {}) => render(Own, { props }).body.replace(/<!--[^>]*-->/g, '');

	it('draws its button and keeps its box closed, also when the product opens it from the start', () => {
		for (const open of [false, true]) {
			const body = drawn({ open });
			expect(body).toMatch(/<button type="button" class="t-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="([^"]+)-box">Filtros<\/button>/);
			expect(body).toMatch(/<div class="t-menu-wrap t-popover-wrap is-closed" inert/);
			expect(body).toMatch(/class="t-popover" role="dialog" aria-label="Filtros" tabindex="-1"/);
		}
	});

	it('writes only the zones that the product gives', () => {
		expect(drawn()).not.toMatch(/t-popover-(head|foot)/);
		expect(drawn({ zones: true })).toMatch(/<div class="t-popover-head"><h3>Filtros<\/h3><\/div>.*<div class="t-popover-foot"><button type="button">Listo<\/button><\/div>/s);
	});
});

describe('Popover that takes over what the server drew', () => {
	afterAll(closeHarness);

	it.each([false, true])('keeps its elements without a warning, and opens (open from the start: %s)', async (open) => {
		const { body } = render(Own, { props: { open, zones: true, icon: true } });
		const page = await openFixture('PopoverHydrateFixture', { width: 800, height: 600 });
		const said: string[] = [];
		page.raw.on('console', (message) => ['warning', 'error'].includes(message.type()) && said.push(message.text()));
		try {
			expect(await page.raw.evaluate(([body, props]) => (window as unknown as { hydrated: (body: unknown, props: unknown) => boolean }).hydrated(body, props), [body, { open, zones: true, icon: true }])).toBe(true);
			if (!open) await page.raw.click('button[aria-haspopup="dialog"]');
			await page.raw.waitForSelector('.t-popover-wrap:not(.is-closed)');
			expect(await page.attribute('button[aria-haspopup="dialog"]', 'aria-label')).toBe('Filtros');
			expect(said).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
