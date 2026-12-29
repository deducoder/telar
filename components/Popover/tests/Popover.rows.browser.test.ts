import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('PopoverRowsFixture', { width: 390, height: 700, props, ...options });
/** A picture of the rows without their letters, whose edges the browser does not draw twice the same, and where and how each text goes. */
const picture = async (page: FixturePage) => {
	await page.raw.addStyleTag({ content: '.telar *{-webkit-text-fill-color:transparent!important}' });
	// The pointer starts its transitions in the next frame: they are taken to their end
	await page.raw.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => (document.getAnimations().forEach((one) => one.finish()), done())))));
	await page.settled();
	const box = await page.rect('.telar>:first-child');
	const texts = await page.raw.evaluate(() => {
		const found: string[] = [];
		const all = document.createTreeWalker(document.querySelector('.telar')!, NodeFilter.SHOW_TEXT, (node) => (node.textContent!.trim() && !node.parentElement!.closest('.t-popover-wrap') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT));
		while (all.nextNode()) {
			const range = document.createRange();
			range.selectNodeContents(all.currentNode);
			const { left, top, width, height } = range.getBoundingClientRect();
			const { color, font, opacity } = getComputedStyle(all.currentNode.parentElement!);
			found.push([all.currentNode.textContent!.trim(), ...[left, top, width, height].map((one) => one.toFixed(1)), color, font, opacity].join(' '));
		}
		return found;
	});
	return { texts, image: (await page.raw.screenshot({ clip: { x: 0, y: 0, width: 390, height: Math.ceil(box.bottom) + 8 } })).toString('base64') };
};
const both = async (props: Record<string, string>, options: OpenOptions, act: (page: FixturePage) => Promise<unknown>) => {
	const drawn: Awaited<ReturnType<typeof picture>>[] = [];
	for (const plain of ['', '1']) {
		const page = await start({ ...props, plain }, options);
		try {
			await act(page);
			drawn.push(await picture(page));
		} finally {
			await page.close();
		}
	}
	expect(drawn[0].texts).toEqual(drawn[1].texts);
	expect(drawn[0].texts.length).toBeGreaterThan(5);
	expect(drawn[0].image === drawn[1].image).toBe(true);
};
const row = (page: FixturePage, at: number) => page.raw.locator('.t-dl-row,.t-row').nth(at);

const kinds = ['list', 'card', 'rows'];
describe.each(kinds)('a row that opens a popover, in a %s', (kind) => {
	it.each(['light', 'dark'])('is drawn as one that is alone, in %s', async (theme) => {
		await both({ kind, theme }, {}, async () => {});
	});

	it('is drawn as one that is alone with forced colors', async () => {
		await both({ kind }, {}, async (page) => {
			await page.raw.emulateMedia({ forcedColors: 'active' });
			// The system gives the text of a link its own color, and `t-row` alone is a link
			await page.raw.addStyleTag({ content: '.t-row,.t-row *{forced-color-adjust:none;color:CanvasText!important}' });
			// Nor does it let the letters of a value be transparent, as the picture needs them
			await page.raw.addStyleTag({ content: '.t-dl-row .v{forced-color-adjust:none;color:CanvasText!important}' });
		});
	});

	it.each([0, 1, 2])('answers to the pointer and to the press as one that is alone (%s)', async (at) => {
		await both({ kind }, {}, async (page) => {
			await row(page, at).hover();
		});
		await both({ kind }, {}, async (page) => {
			await row(page, at).hover();
			await page.raw.mouse.down();
		});
	});

	it('shows the keyboard as one that is alone', async () => {
		await both({ kind }, {}, async (page) => {
			await page.raw.keyboard.press('Tab');
			await page.raw.keyboard.press('Tab');
		});
	});

	it.each([0.02, 0.5, 0.98])('opens at any point of it, at %s of its width, and points at what they share', async (part) => {
		const page = await start({ kind });
		try {
			const at = (await row(page, 1).boundingBox())!;
			await page.raw.mouse.click(at.x + at.width * part, at.y + 3);
			await page.raw.waitForSelector('.t-popover-wrap:not(.is-closed)');
			await page.settled();
			const [box, arrow] = [await page.rect('.t-popover-wrap:not(.is-closed) .t-popover'), await page.rect('.t-popover-wrap:not(.is-closed) > .t-arrow')];
			expect(box.top - at.y - at.height).toBeCloseTo(8, 0);
			expect(box.right).toBeCloseTo(at.x + at.width, 0);
			expect((arrow.left + arrow.right) / 2).toBeCloseTo((box.left + box.right) / 2, 0);
		} finally {
			await page.close();
		}
	});
});

it('draws a breakdown with the letters of the box, not with the ones of the list it opens from', async () => {
	const page = await start({ kind: 'list' });
	try {
		const letters = await page.raw.locator('.t-popover').first().evaluate((box) => [...box.querySelectorAll('dt,dd')].map((one) => { const { fontSize, lineHeight, fontWeight } = getComputedStyle(one); return `${fontSize} ${lineHeight} ${fontWeight}`; }));
		expect(letters).toEqual(['15px 22px 400', '15px 22px 400', '15px 22px 500', '15px 22px 500']);
	} finally {
		await page.close();
	}
});
