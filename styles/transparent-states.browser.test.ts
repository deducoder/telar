import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const CLEAR = 'rgba(0, 0, 0, 0)';

/** The color the browser computes for the text mixed at a share over nothing: the mark of a transparent piece. */
const mark = (page: Page, share: number) =>
	page.raw.evaluate((share) => {
		const probe = document.createElement('i');
		probe.style.background = `color-mix(in srgb, var(--text) ${share}%, transparent)`;
		document.querySelector('.telar')!.append(probe);
		const color = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return color;
	}, share);

const background = async (page: Page, selector: string) => (await page.style(selector, ['backgroundColor'])).backgroundColor;

/** What the piece paints while the mouse holds it down. It leaves before releasing, so nothing is activated. */
async function held(page: Page, selector: string) {
	await page.raw.hover(selector);
	await page.raw.mouse.down();
	await page.raw.waitForTimeout(250);
	const color = await background(page, selector);
	await page.raw.mouse.move(1, 1);
	await page.raw.mouse.up();
	await page.raw.waitForTimeout(250);
	return color;
}

const button = (name: string, label: string) => `[data-name="${name}"] button[aria-label="${label}"]`;

for (const theme of behaviorThemes) {
	describe(`states of the transparent pieces (${theme})`, () => {
		it('marks a stepper button with the text at 12% while it is pressed, in its three sizes, unless it is disabled', async () => {
			const page = await openFixture('TransparentStatesFixture', { theme });
			try {
				const pressed = await mark(page, 12);
				for (const name of ['normal', 'small', 'field'])
					for (const label of ['Quitar uno', 'Agregar uno']) expect(await held(page, button(name, label)), `${name} ${label}`).toBe(pressed);
				// held does not hover a disabled button: the mouse goes to where it is
				const disabled = button('minimum', 'Quitar uno');
				const box = await page.rect(disabled);
				await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
				await page.raw.mouse.down();
				await page.raw.waitForTimeout(250);
				expect(await background(page, disabled)).toBe(CLEAR);
				await page.raw.mouse.up();
			} finally {
				await page.close();
			}
		});

		it('marks a social link of the footer with the text at 6% under the pointer and at 12% while it is pressed', async () => {
			const page = await openFixture('TransparentStatesFixture', { theme });
			try {
				const link = '.t-foot .social a';
				expect(await background(page, link)).toBe(CLEAR);
				await page.raw.hover(link);
				await page.raw.waitForTimeout(250);
				expect(await background(page, link)).toBe(await mark(page, 6));
				await page.raw.mouse.move(1, 1);
				expect(await held(page, link)).toBe(await mark(page, 12));
			} finally {
				await page.close();
			}
		});
	});
}

describe('the social links of the footer', () => {
	it('keep the whole circle they paint when pressed inside the column of the footer, the first starting at its edge', async () => {
		const page = await openFixture('TransparentStatesFixture', { theme: behaviorThemes[0] });
		try {
			const one = await page.raw.evaluate(() => {
				const foot = document.querySelector('.t-foot')!;
				const style = getComputedStyle(foot);
				const edge = foot.getBoundingClientRect().left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
				return { edge, first: document.querySelector('.t-foot .social a')!.getBoundingClientRect().left };
			});
			expect(Math.abs(one.first - one.edge)).toBeLessThanOrEqual(0.5);
		} finally {
			await page.close();
		}
	});
});
