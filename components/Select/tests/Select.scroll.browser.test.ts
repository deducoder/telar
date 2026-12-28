import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const many = Array.from({ length: 30 }, (_, at) => ({ value: `${at}`, label: `Opción ${at + 1}` }));

/** A page that scrolls, with its field at 200 from the top. */
async function open(given: object, act: (page: FixturePage) => Promise<void>, props: object = {}) {
	const page = await openFixture('SelectFixture', { width: 390, height: 700, props: { given: JSON.stringify(given), top: '200', ...props } });
	try {
		await page.raw.evaluate(() => (document.body.style.paddingBottom = '2000px'));
		await act(page);
	} finally {
		await page.close();
	}
}
const isOpen = (page: FixturePage) => page.raw.$eval('#pick', (one) => one.matches(':open'));
async function unfold(page: FixturePage) {
	await page.raw.click('#pick');
	await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#pick')!, '::picker(select)').opacity === '1');
}
/** Turns the wheel over a point of the page, out of the list. */
async function wheel(page: FixturePage, by: number, at: [number, number] = [20, 60]) {
	await page.raw.mouse.move(...at);
	await page.raw.mouse.wheel(0, by);
}
const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise<void>((done) => { let left = 6; requestAnimationFrame(function next() { if (left--) requestAnimationFrame(next); else done(); }); }));

describe('the open list of Select when something scrolls', () => {
	it.each([['a field', {}], ['a compact one', { compact: true }]])('closes with the page, which goes on without a jump, and chooses nothing: %s', async (_, more) => {
		await open({ value: 'card', ...more }, async (page) => {
			await unfold(page);
			await wheel(page, 120);
			await expect.poll(() => isOpen(page)).toBe(false);
			await expect.poll(() => page.raw.evaluate(() => scrollY)).toBe(120);
			await frames(page);
			expect(await page.raw.evaluate(() => [scrollY, document.activeElement?.id, document.querySelectorAll('[popover]').length])).toEqual([120, 'pick', 0]);
			expect([await page.raw.textContent('#value'), await page.raw.textContent('#heard')]).toEqual(['"card"', '[]']);
		});
	});

	it('closes with the box that scrolls around it, and opens again', async () => {
		await open({ value: 'card' }, async (page) => {
			await page.raw.evaluate(() => Object.assign(document.querySelector('form')!.style, { height: '160px', overflowY: 'auto', paddingBottom: '600px', boxSizing: 'border-box', marginTop: '0' }));
			await unfold(page);
			await page.raw.$eval('form', (box) => box.scrollBy(0, 30));
			await expect.poll(() => isOpen(page)).toBe(false);
			await unfold(page);
			expect(await isOpen(page)).toBe(true);
		});
	});

	it('stays when what scrolls is the list, also past its end', async () => {
		await open({ options: many, value: '0' }, async (page) => {
			await unfold(page);
			const { x, y } = (await page.raw.$eval('#pick option:nth-of-type(3)', (one) => { const { left, top, width, height } = one.getBoundingClientRect(); return { x: left + width / 2, y: top + height / 2 }; }));
			const first = () => page.raw.$eval('#pick option:nth-of-type(3)', (one) => one.getBoundingClientRect().top);
			const from = await first();
			await wheel(page, 200, [x, y]);
			await expect.poll(first).toBeLessThan(from - 100);
			await wheel(page, 5000, [x, y]);
			await frames(page);
			await wheel(page, 400, [x, y]);
			await frames(page);
			expect([await isOpen(page), await page.raw.evaluate(() => scrollY)]).toEqual([true, 0]);
		});
	});

	it('stays when it opens on a far option and when another box scrolls', async () => {
		await open({ options: many, value: '25' }, async (page) => {
			await page.raw.evaluate(() => { const box = Object.assign(document.createElement('div'), { id: 'other', innerHTML: '<div style="height:900px"></div>' }); box.style.cssText = 'height:100px;overflow:auto'; document.body.append(box); });
			await unfold(page);
			await page.raw.$eval('#other', (box) => box.scrollBy(0, 80));
			await frames(page);
			expect(await isOpen(page)).toBe(true);
		});
	});
});
