import { expect } from 'vitest';
import { openManual, type FixturePage } from '../browser/harness';

/** The example `id` of a page of the manual, with its box and its controls. */
export const demoOf = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
export const pick = (page: FixturePage, id: string, name: string, value: string) => demoOf(page, id).getByLabel(name, { exact: true }).selectOption({ label: value });
export const flip = (page: FixturePage, id: string, name: string) => demoOf(page, id).locator('.t-line', { has: page.raw.getByText(name, { exact: true }) }).getByRole('switch').click();
export const codeIn = (page: FixturePage, id: string) => demoOf(page, id).locator('pre').first().innerText();

/** How tall the box of the example is, and whether what matches `piece` is whole in it and in its middle. */
export async function drawnIn(page: FixturePage, id: string, piece: string) {
	await page.settled();
	return demoOf(page, id).evaluate((one, piece) => {
		const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
		const drawn = one.querySelector(`[data-stage] ${piece}`)!.getBoundingClientRect();
		return {
			height: stage.height,
			middle: Math.abs(drawn.top + drawn.height / 2 - stage.top - stage.height / 2) <= 1,
			inside: drawn.left >= stage.left && drawn.right <= stage.right && drawn.top >= stage.top && drawn.bottom <= stage.bottom
		};
	}, piece);
}

/** Each old address of the page `name`, after its `?doc=` or `?screen=`, opens the page at the section it says. */
export async function leads(name: string, addresses: [old: string, now: string][]) {
	const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
	const home = page.raw.url();
	try {
		for (const [old, now] of addresses) {
			await page.raw.goto('about:blank');
			await page.raw.goto(new URL(old, home).href);
			await page.raw.waitForFunction(([name, now]) => {
				const box = document.querySelector(now)?.getBoundingClientRect();
				return location.search === `?doc=components/${name}` && location.hash === now && box && box.top >= 0 && box.top < innerHeight;
			}, [name, now], { timeout: 10000 }).catch(() => { throw new Error(`${old} does not lead to ${now}`); });
		}
		expect(addresses.length).toBeGreaterThan(0);
	} finally {
		await page.close();
	}
}
