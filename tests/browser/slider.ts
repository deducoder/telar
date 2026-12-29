import { openFixture, type FixturePage, type OpenOptions } from './harness';

export const open = (given: object = {}, options: OpenOptions = {}) => openFixture('SliderFixture', { ...options, props: { given: JSON.stringify(given), ...options.props } });

/** What the product knows: the value, and each one it heard once it was let go. */
export const said = async (page: FixturePage) => ({ value: JSON.parse((await page.raw.locator('#value').textContent())!), heard: JSON.parse((await page.raw.locator('#heard').textContent())!) });

/** The place of each circle along the bar, from 0 to 1, as it is drawn: 0 is a circle at its start and 1 at its end. */
export const places = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const bar = document.querySelector('.t-slider-track')!.getBoundingClientRect();
		return [...document.querySelectorAll<HTMLElement>('.t-slider-thumb')].map((one) => {
			const { left, width } = one.getBoundingClientRect();
			return Math.round(((left + width / 2 - bar.left - one.offsetWidth / 2) / (bar.width - one.offsetWidth)) * 1000) / 1000;
		});
	});

/** Where on the screen a part of the bar is, from 0 to 1. */
export const spot = (page: FixturePage, part: number) =>
	page.raw.evaluate((part) => {
		const bar = document.querySelector('.t-slider-track')!.getBoundingClientRect();
		const { offsetWidth: size } = document.querySelector<HTMLElement>('.t-slider-thumb')!;
		return { x: bar.left + size / 2 + (bar.width - size) * part, y: bar.top + bar.height / 2 };
	}, part);

/** Presses in a part of the bar, goes to each of the others and lets go in the last one. */
export async function drag(page: FixturePage, from: number, ...to: number[]): Promise<void> {
	const { mouse } = page.raw;
	const at = await spot(page, from);
	await mouse.move(at.x, at.y);
	await mouse.down();
	for (const part of to) {
		const { x, y } = await spot(page, part);
		await mouse.move(x, y, { steps: 8 });
	}
	await mouse.up();
	await page.settled();
}
