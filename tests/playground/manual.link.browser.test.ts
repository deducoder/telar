import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes = [['the narrowest phone', 320], ['a phone', 390], ['a computer', 1280]] as const;
const open = (width: number) => openManual('components/link', { width, height: 844, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, name: string, value: string) => box(page, 'try-link').getByLabel(name, { exact: true }).selectOption({ label: value });
const code = (page: FixturePage) => box(page, 'try-link').locator('pre').first().innerText();

describe('the page of Link in the manual', () => {
	it('is tried with its controls, and its code says what is chosen', async () => {
		const page = await open(1280);
		try {
			const link = box(page, 'try-link').locator('[data-stage] .t-link');
			expect((await link.innerText()).trim()).toBe('Ver los términos de uso');
			await expect.poll(() => code(page)).toMatch(/<Link href="#terminos">/);
			await pick(page, 'Dónde va', 'En un párrafo');
			await pick(page, 'A dónde lleva', 'Otro sitio');
			await expect.poll(() => code(page)).toMatch(/<p [^]*Lee los[^]*<Link\s+[^>]*\binline\b[^>]*>/);
			expect(await code(page)).toContain('href="https://github.com/deducoder/telar"');
			expect(await code(page)).not.toMatch(/place|\{#if/);
			expect(await link.getAttribute('href')).toBe('https://github.com/deducoder/telar');
			expect(await box(page, 'try-link').locator('[data-stage] p').innerText()).toBe('Lee los términos de uso antes de seguir.');
			// A tap on it leaves the page of the manual where it is
			await link.click();
			expect(new URL(page.raw.url()).searchParams.get('doc')).toBe('components/link');
			expect(new URL(page.raw.url()).hash).toBe('');
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps its box as tall, with the piece whole and in its middle, whatever is chosen, on %s', async (_, width) => {
		const page = await open(width);
		try {
			const seen = () =>
				box(page, 'try-link').evaluate((one) => {
					const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
					const drawn = (one.querySelector('[data-stage] p') ?? one.querySelector('[data-stage] .t-link'))!;
					const range = document.createRange();
					range.selectNodeContents(drawn);
					const text = range.getBoundingClientRect();
					const off = [text.left + text.width / 2 - stage.left - stage.width / 2, text.top + text.height / 2 - stage.top - stage.height / 2];
					return { height: stage.height, lines: Math.round(text.height / 24), off: off.map(Math.abs), inside: text.left >= stage.left && text.right <= stage.right };
				});
			await box(page, 'try-link').locator('.t-link').waitFor();
			const alone = await seen();
			await pick(page, 'Dónde va', 'En un párrafo');
			await page.settled();
			const inside = await seen();
			expect(inside.height).toBe(alone.height);
			for (const one of [alone, inside]) {
				expect(one.inside).toBe(true);
				expect(one.off[1]).toBeLessThanOrEqual(2);
			}
			expect(alone.off[0]).toBeLessThanOrEqual(1);
			// One of two lines fills its box and starts at its left
			if (inside.lines === 1) expect(inside.off[0]).toBeLessThanOrEqual(1);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('draws the two forms of each state apart and inside the table, side by side on a computer and one under the other on a phone, on %s', async (_, width) => {
		const page = await open(width);
		try {
			await page.raw.locator('[data-state-table] .t-link').first().waitFor();
			const found = await page.raw.locator('[data-state-table]').evaluate((table) => {
				const edge = table.querySelector('[data-stage]')!.getBoundingClientRect().right;
				return [...table.querySelectorAll('tbody tr')].map((row) => {
					const all = [...row.querySelectorAll('td')].map((one) => one.getBoundingClientRect());
					const links = [...row.querySelectorAll('.t-link')].map((one) => one.getBoundingClientRect());
					return { count: links.length, beside: all[1].left >= all[0].right, under: all[1].top >= all[0].bottom, inside: links.every((one) => one.right <= edge - 8) };
				});
			});
			expect(found).toEqual(Array(4).fill({ count: 2, beside: width === 1280, under: width !== 1280, inside: true }));
		} finally {
			await page.close();
		}
	}, 60000);
});
