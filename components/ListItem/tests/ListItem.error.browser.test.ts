import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

// With room for its text in one line
const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('ListRowsFixture', { width: 480, height: 700, props: { kind: 'select', ...props }, ...options });
const WRONG = 'No se guardó. Prueba otra vez.';
const heights = (page: FixturePage) => page.raw.locator('.t-list-rows>li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
const change = (page: FixturePage) => page.raw.getByRole('button', { name: 'Cambiar' }).click();

describe('what a ListItem could not save', () => {
	it.each([['', 48], ['1', 68]] as const)('goes under its name, or under its second line, and leaves with the product: %s', async (detail, height) => {
		const page = await start({ detail });
		try {
			const said = page.raw.locator('div.t-dl-row .t-line-error');
			expect(await heights(page)).toEqual([height, height, 48]);
			// Its place is there before, empty: only so a screen reader says what comes to it
			expect([await said.getAttribute('role'), await said.textContent()]).toEqual(['status', '']);
			await change(page);
			await expect.poll(() => said.textContent()).toBe(WRONG);
			await page.settled();
			expect(await heights(page)).toEqual([height, height + 20, 48]);
			const under = await page.rect(detail ? '.t-dl-row small' : '.t-list-text>span');
			const line = await page.rect('.t-dl-row .t-line-error>span>span');
			expect(line.top - under.bottom).toBe(2);
			expect((await page.rect('div.t-dl-row .t-line-error')).left).toBe(under.left);
			expect(await page.raw.getByRole('status').filter({ hasText: WRONG }).count()).toBe(1);
			// The Select says it too to who comes back to it
			expect(await page.raw.getByRole('combobox').getAttribute('aria-invalid')).toBe('true');
			await change(page);
			await expect.poll(() => said.textContent()).toBe('');
			await page.settled();
			expect(await heights(page)).toEqual([height, height, 48]);
		} finally {
			await page.close();
		}
	});

	it('looks as the one of a Switch', async () => {
		const [mine, its] = [await start({ error: WRONG }, { width: 720 }), await start({ kind: 'switch', error: WRONG }, { width: 720 })];
		try {
			const names = ['color', 'fontSize', 'lineHeight', 'fontWeight', 'gap', 'visibility', 'opacity'];
			for (const page of [mine, its]) await page.settled();
			expect(await mine.style('.t-line-error.is-on>span', names)).toEqual(await its.style('.t-line-error.is-on>span', names));
			expect(await mine.raw.locator('.t-line-error.is-on svg').innerHTML()).toBe(await its.raw.locator('.t-line-error.is-on svg').innerHTML());
			expect((await heights(mine))[1]).toBe((await heights(its))[0]);
		} finally {
			await mine.close();
			await its.close();
		}
	});

	it('waits for the release while somebody presses', async () => {
		const page = await start();
		try {
			await page.raw.evaluate(() => {
				document.addEventListener('pointerdown', () => [...document.querySelectorAll('button')].find((one) => one.textContent === 'Cambiar')!.click(), { once: true });
			});
			const box = await page.rect('.t-list-rows>li:last-child a');
			await page.raw.mouse.move(box.left + 40, box.top + 24);
			await page.raw.mouse.down();
			await page.settled();
			expect((await page.rect('.t-list-rows>li:last-child a')).top).toBe(box.top);
			await page.raw.mouse.up();
			await expect.poll(() => page.raw.locator('div.t-dl-row .t-line-error').textContent()).toBe(WRONG);
			await expect.poll(() => page.attribute('.telar', 'data-touched')).toBe('#perfil');
		} finally {
			await page.close();
		}
	});
});
