import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, serverCacheDir } from './harness';

const repo = fileURLToPath(new URL('../../../', import.meta.url));

afterAll(closeHarness);

describe('the real browser harness', () => {
	it('mounts a component with dist/tokens.css and styles/telar.css', async () => {
		const page = await openFixture('Probe');
		try {
			expect(await page.attribute('.telar', 'data-theme')).toBe('light');
			const style = await page.style('#probe-button', ['backgroundColor', 'minHeight', 'borderRadius']);
			expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
			expect(style.minHeight).toBe('56px');
			expect(await page.variable('.telar', '--accent')).not.toBe('');
		} finally {
			await page.close();
		}
	});

	it('mounts it in dark and light', async () => {
		const light = await openFixture('Probe', { theme: 'light' });
		const dark = await openFixture('Probe', { theme: 'dark' });
		try {
			expect(await dark.attribute('.telar', 'data-theme')).toBe('dark');
			const bg = async (page: typeof light) => (await page.style('.telar', ['backgroundColor'])).backgroundColor;
			expect(await bg(light)).not.toBe(await bg(dark));
		} finally {
			await light.close();
			await dark.close();
		}
	});

	it('opens at the width of a phone and of a desktop', async () => {
		const phone = await openFixture('Probe', { width: 360, height: 760 });
		const desktop = await openFixture('Probe', { width: 1024, height: 768 });
		try {
			expect(await phone.evaluate(() => window.innerWidth)).toBe(360);
			expect(await desktop.evaluate(() => window.innerWidth)).toBe(1024);
		} finally {
			await phone.close();
			await desktop.close();
		}
	});

	it('scrolls the page and measures where an element is on the screen', async () => {
		const page = await openFixture('Probe', { width: 360, height: 760 });
		try {
			const before = await page.rect('#marker');
			expect(before.top).toBeGreaterThan(760);
			await page.scrollTo(1000);
			expect(await page.evaluate(() => window.scrollY)).toBe(1000);
			const after = await page.rect('#marker');
			expect(after.top).toBeGreaterThanOrEqual(0);
			expect(after.bottom).toBeLessThanOrEqual(760);
			expect(after.top).toBeCloseTo(before.top - 1000, 0);
		} finally {
			await page.close();
		}
	});

	it('sends real touch events with a finger', async () => {
		const page = await openFixture('Probe', { width: 360, height: 760, touch: true });
		try {
			const pad = await page.rect('#pad');
			await page.swipe(
				{ x: pad.left + pad.width / 2, y: pad.top + 20 },
				{ x: pad.left + pad.width / 2, y: pad.top + 120 }
			);
			const events = await page.evaluate(() => (window as unknown as { __events: string[] }).__events);
			expect(events).toContain('pointerdown:touch');
			expect(events).toContain('pointermove:touch');
			expect(events).toContain('pointerup:touch');
		} finally {
			await page.close();
		}
	});

	it('a finger on a surface with touch-action none does not scroll the page', async () => {
		const page = await openFixture('Probe', { width: 360, height: 760, touch: true });
		try {
			const pad = await page.rect('#pad');
			await page.swipe({ x: pad.left + 40, y: pad.top + 120 }, { x: pad.left + 40, y: pad.top + 20 });
			expect(await page.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

describe('the vite cache of the harness', () => {
	it("keeps the dependency cache of its server out of the repo's node_modules", async () => {
		const page = await openFixture('Probe');
		try {
			const cache = await serverCacheDir();
			expect(relative(repo, cache).startsWith('node_modules')).toBe(false);
			expect(cache.startsWith(tmpdir())).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('removes that cache when the harness closes', async () => {
		const cache = await serverCacheDir();
		await closeHarness();
		expect(existsSync(cache)).toBe(false);
	});
});
