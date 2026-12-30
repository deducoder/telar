import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** The most a test of a page kept busy may take: each look waits for frames that a busy page draws far apart. */
const LOADED = 120_000;

const CLEAR = 'rgba(0, 0, 0, 0)';

/** A share of the text color over nothing, as the browser computes it. */
const mark = (share: number) => `color-mix(in srgb, var(--text) ${share}%, transparent)`;

const OFF = ['buttons-off', 'links-off', 'slide-off', 'icons-off', 'tabs-off', 'inside-off'];

for (const theme of behaviorThemes) {
	describe(`an unselected segment (${theme})`, () => {
		const open = (busy = 0) => openFixture('SegPressedFixture', { theme, busy });
		const fill = async (page: Awaited<ReturnType<typeof open>>, id: string) => (await page.style(`#${id}`, ['backgroundColor'])).backgroundColor;
		const paint = (page: Awaited<ReturnType<typeof open>>, value: string) =>
			page.raw.evaluate((value) => {
				const probe = document.createElement('i');
				probe.style.background = value;
				document.querySelector('.telar')!.append(probe);
				const color = getComputedStyle(probe).backgroundColor;
				probe.remove();
				return color;
			}, value);

		it('paints 12% of the text color when it is marked as pressed', async () => {
			const page = await open();
			try {
				const pressed = await paint(page, mark(12));
				for (const id of OFF) {
					expect(await fill(page, id), `${id} at rest`).toBe(CLEAR);
					await page.raw.evaluate((id) => document.getElementById(id)!.classList.add('is-active'), id);
					expect(await fill(page, id), `${id} marked`).toBe(pressed);
				}
			} finally {
				await page.close();
			}
		});

		// The page is also kept busy at each frame, as a loaded machine does: its transitions start late and its frames come far apart
		it.each([0, 250])('paints it while the mouse holds the button down, and lets go on release (page busy %i ms)', { timeout: LOADED }, async (busy) => {
			const page = await open(busy);
			try {
				const pressed = await paint(page, mark(12));
				for (const id of OFF) {
					await page.raw.hover(`#${id}`);
					await page.raw.mouse.down();
					await page.settled();
					expect(await fill(page, id), `${id} held`).toBe(pressed);
					await page.raw.mouse.move(1, 1);
					await page.raw.mouse.up();
					await page.settled();
					expect(await fill(page, id), `${id} let go`).toBe(CLEAR);
				}
			} finally {
				await page.close();
			}
		});

		it('presses the chosen segment over its blue, and leaves a disabled one and the hover as they were', async () => {
			const page = await open();
			try {
				const tint = await paint(page, 'color-mix(in srgb, var(--text) 12%, color-mix(in srgb, var(--accent) 12%, transparent))');
				const hover = await paint(page, mark(6));
				const chosen = page.raw.locator('#buttons [aria-pressed="true"]');
				await chosen.evaluate((el) => el.classList.add('is-active'));
				expect(await fill(page, 'buttons-disabled'), 'disabled at rest').toBe(CLEAR);
				await page.raw.evaluate(() => document.getElementById('buttons-disabled')!.classList.add('is-active'));
				expect(await fill(page, 'buttons-disabled'), 'disabled marked').toBe(CLEAR);
				expect(await chosen.evaluate((el) => getComputedStyle(el).backgroundColor), 'chosen marked').toBe(tint);
				await page.raw.hover('#buttons-off');
				await page.settled();
				expect(await fill(page, 'buttons-off'), 'hover').toBe(hover);
			} finally {
				await page.close();
			}
		});
	});
}
