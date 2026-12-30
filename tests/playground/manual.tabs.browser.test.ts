import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, openPiece } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Tabs in the manual', () => {
	it.each(['try-tabs', 'in-a-detail', 'in-a-card'])('lets a person try the example %s: tap a tab, go on with the keyboard and see the content of each', async (id) => {
		const page = await openManual('components/tabs', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator(`[data-demo="${id}"]`);
			const tabs = demo.getByRole('tab');
			await tabs.first().waitFor();
			const names = await tabs.allTextContents();
			expect(names.length).toBe(3);
			const read = new Set<string>();
			for (const name of names) {
				await demo.getByRole('tab', { name, exact: true }).click();
				await demo.getByRole('tabpanel', { name, exact: true }).waitFor();
				expect(await demo.getByRole('tabpanel').count(), name).toBe(1);
				read.add((await demo.getByRole('tabpanel').textContent())!.trim());
			}
			expect(read.size).toBe(3);
			await page.raw.keyboard.press('Home');
			await demo.getByRole('tabpanel', { name: names[0], exact: true }).waitFor();
			expect(await demo.getByRole('tab', { selected: true }).textContent()).toBe(names[0]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says which one to use to change of page and to choose a value', async () => {
		const page = await openManual('components/tabs', { width: 390, height: 844 });
		try {
			const which = await page.raw.locator('table').last().textContent();
			for (const name of ['Tabs', 'LinkSelector', 'OptionGroup']) expect(which).toContain(name);
		} finally {
			await page.close();
		}
	}, 60000);

	// A product copies what the examples write: a text with no piece or class of Telar around it would be drawn in the font of the browser.
	// The page of the manual has a font of its own that would hide it, so the contents are looked at without the one they inherit
	it.each([
		['the manual', () => openManual('components/tabs', { width: 390, height: 844 }), '[data-demo]'],
		['its gallery', () => openPiece('Tabs', { width: 390, height: 844 }), '[data-state]']
	] as const)('writes every content of the examples of %s in the fonts of Telar', async (name, open, box) => {
		const page = await open();
		try {
			await page.raw.locator(`${box} [role="tab"]`).first().waitFor();
			const found = await page.raw.evaluate((box) => {
				const style = getComputedStyle(document.querySelector('.telar')!);
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				const fonts = ['--font-text', '--font-title'].map((name) => {
					probe.style.fontFamily = style.getPropertyValue(name);
					return getComputedStyle(probe).fontFamily;
				});
				probe.remove();
				return [...document.querySelectorAll(`${box} [role="tabpanel"]`)].map((panel) => {
					(panel as HTMLElement).style.fontFamily = 'inherited';
					const own = [...panel.querySelectorAll<HTMLElement>('*')].filter((one) => one.matches('input, textarea') || [...one.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()));
					return { texts: own.length, other: own.filter((one) => !fonts.includes(getComputedStyle(one).fontFamily)).map((one) => one.textContent) };
				});
			}, box);
			expect(found.length).toBe(name === 'the manual' ? 11 : 6);
			expect(found.filter((panel) => panel.texts === 0)).toEqual([]);
			expect(found.flatMap((panel) => panel.other)).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);
});
