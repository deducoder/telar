import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const settle = (page: Page) => page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet,.t-dialog,.t-sheet .body')].every((one) => one.getAnimations().length === 0));

async function open(props: Record<string, string> = {}, sections = 0): Promise<Page> {
	const page = await openFixture('SheetLeaveFixture', { width: 390, height: 800, touch: true, props });
	page.raw.setDefaultTimeout(5000);
	await page.raw.click('#open');
	await page.raw.waitForSelector('.t-sheet');
	await settle(page);
	await page.raw.fill('#name', 'Escrito');
	for (const to of ['#to-one', '#to-two'].slice(0, sections)) {
		await page.raw.click(to);
		await page.raw.waitForSelector(to === '#to-one' ? '#note' : '#more', { state: 'visible' });
		await settle(page);
	}
	await page.raw.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
	await page.raw.waitForTimeout(100);
	await settle(page);
	return page;
}
const text = (page: Page, id: string) => page.raw.textContent(`#${id}`);
const gone = (page: Page) => page.raw.locator('.t-sheet').waitFor({ state: 'detached' });

/** The three ways a person closes a sheet, and the close that Telar draws. */
const ways: Record<string, (page: Page) => Promise<unknown>> = {
	escape: (page) => page.raw.keyboard.press('Escape'),
	veil: (page) => page.raw.touchscreen.tap(195, 40),
	drag: async (page) => {
		const grab = await page.rect('.t-sheet .grab');
		await page.swipe({ x: 195, y: grab.top + 2 }, { x: 195, y: grab.top + 300 });
	},
	close: (page) => page.raw.click('.t-sheet-head > button:first-child')
};

describe('what the product hears before a sheet closes', () => {
	for (const [by, go] of Object.entries(ways)) {
		it(`says once that it was ${by}, and closes`, async () => {
			const page = await open();
			try {
				await go(page);
				await gone(page);
				expect([await text(page, 'heard'), await text(page, 'closed')]).toEqual([`sheet:${by}`, '1']);
			} finally {
				await page.close();
			}
		});

		it(`stays open, where it was and with what was typed, when the product says no to ${by}`, async () => {
			const page = await open({ stays: 'sheet' });
			try {
				const { top } = await page.rect('.t-sheet');
				await go(page);
				await page.raw.waitForTimeout(100);
				await settle(page);
				expect([await text(page, 'heard'), await text(page, 'closed')]).toEqual([`sheet:${by}`, '0']);
				expect(await page.raw.inputValue('#name')).toBe('Escrito');
				expect(Math.round((await page.rect('.t-sheet')).top - top)).toBe(0);
			} finally {
				await page.close();
			}
		});
	}

	it('says nothing when a pull down only makes it smaller, or while it saves', async () => {
		for (const props of [{ size: 'full' }, { saving: 'yes' }] as Record<string, string>[]) {
			const page = await open(props);
			try {
				await (props.saving ? ways.escape(page) : ways.drag(page));
				await page.raw.waitForTimeout(100);
				await settle(page);
				expect([await page.raw.locator('.t-sheet').count(), await text(page, 'heard')]).toEqual([1, '']);
			} finally {
				await page.close();
			}
		}
	});

	it('lets the product ask with a Dialog: staying keeps what was typed, leaving closes it', async () => {
		for (const by of ['escape', 'veil', 'drag', 'close']) {
			const page = await open({ stays: 'ask' });
			try {
				await ways[by](page);
				await page.raw.click('#stay');
				await page.raw.locator('.t-dialog').waitFor({ state: 'detached' });
				expect(await page.raw.inputValue('#name')).toBe('Escrito');
				await ways[by](page);
				await page.raw.click('#leave');
				await gone(page);
				await expect.poll(() => page.raw.evaluate(() => document.activeElement?.id), { message: by }).toBe('open');
			} finally {
				await page.close();
			}
		}
	}, 60_000);
});

describe('keeping on writing after the question of the product', () => {
	const seen = (page: Page) =>
		page.raw.evaluate(() => {
			const field = document.querySelector('#last')!.getBoundingClientRect();
			const body = document.querySelector('.t-sheet .body')!.getBoundingClientRect();
			return { focus: document.activeElement?.id, shows: field.top >= body.top && field.bottom <= innerHeight, top: Math.round(document.querySelector('.t-sheet')!.getBoundingClientRect().top) };
		});
	/** A sheet at medium height whose last field was tapped: it grew for the keyboard. */
	async function typing(free: string): Promise<Page> {
		const page = await openFixture('SheetLeaveFixture', { width: 390, height: 800, touch: true, props: { stays: 'ask', lines: '30', free } });
		page.raw.setDefaultTimeout(5000);
		await page.raw.click('#open');
		await page.raw.waitForSelector('.t-sheet');
		await settle(page);
		await page.raw.evaluate(() => {
			const body = document.querySelector('.t-sheet .body')!;
			body.scrollTop = body.scrollHeight;
		});
		await page.raw.locator('#last').tap();
		await page.raw.keyboard.type('Escrito');
		await settle(page);
		expect(await seen(page)).toEqual({ focus: 'last', shows: true, top: 24 });
		return page;
	}
	const stay = async (page: Page) => {
		await page.raw.locator('#stay').tap();
		await page.raw.locator('.t-dialog').waitFor({ state: 'detached' });
		await page.raw.waitForTimeout(100);
		await settle(page);
	};

	for (const free of ['', 'yes']) {
		for (const [name, go] of Object.entries({
			'a tap out of it': ways.veil,
			Escape: ways.escape,
			'a click out of it that takes its time': async (page: Page) => {
				await page.raw.mouse.move(195, 10);
				await page.raw.mouse.down();
				await page.raw.waitForTimeout(150);
				await page.raw.mouse.up();
			}
		})) {
			it(`leaves the sheet as it was, with the field in sight, after ${name} (${free ? 'the head of the product' : 'the head of Telar'})`, async () => {
				const page = await typing(free);
				try {
					await (name === 'a tap out of it' ? page.raw.touchscreen.tap(195, 10) : go(page));
					await page.raw.locator('.t-dialog').waitFor();
					await settle(page);
					expect((await seen(page)).top).toBe(24);
					await stay(page);
					expect(await seen(page)).toEqual({ focus: 'last', shows: true, top: 24 });
					expect(await page.raw.inputValue('#last')).toBe('Escrito');
				} finally {
					await page.close();
				}
			});
		}

		it(`shows the field after a pull down (${free ? 'the head of the product' : 'the head of Telar'})`, async () => {
			const page = await typing(free);
			try {
				// The first one takes it back to medium and the second one asks to close it
				await ways.drag(page);
				await settle(page);
				const { top } = await seen(page);
				expect(top).toBeGreaterThan(200);
				await ways.drag(page);
				await page.raw.locator('.t-dialog').waitFor();
				await stay(page);
				expect(await seen(page)).toEqual({ focus: 'last', shows: true, top });
			} finally {
				await page.close();
			}
		});
	}

	it('goes back to medium once the person leaves the field for something else of the sheet', async () => {
		const page = await typing('');
		try {
			await page.raw.keyboard.press('Escape');
			await page.raw.locator('.t-dialog').waitFor();
			await stay(page);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#last')!.blur());
			await expect.poll(async () => (await seen(page)).top).toBeGreaterThan(200);
		} finally {
			await page.close();
		}
	});
});

describe('what the product hears before a person leaves a section', () => {
	for (const by of ['escape', 'close']) {
		it(`asks only the section that shows with ${by}, and goes back one step`, async () => {
			const page = await open({}, 2);
			try {
				await ways[by](page);
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Detalles');
				expect(await text(page, 'heard')).toBe(`two:${by}`);
			} finally {
				await page.close();
			}
		});
	}

	for (const by of ['veil', 'drag']) {
		it(`asks every screen with ${by}, the one on top first, and closes them all`, async () => {
			const page = await open({}, 2);
			try {
				await ways[by](page);
				await gone(page);
				expect(await text(page, 'heard')).toBe(`two:${by},one:${by},sheet:${by}`);
			} finally {
				await page.close();
			}
		});

		it(`stays in the section that shows when one under it says no to ${by}, and asks no further`, async () => {
			const page = await open({ stays: 'one' }, 2);
			try {
				await ways[by](page);
				await page.raw.waitForTimeout(100);
				await settle(page);
				expect(await text(page, 'heard')).toBe(`two:${by},one:${by}`);
				expect(await page.raw.textContent('.t-sheet-head h4')).toBe('Más');
			} finally {
				await page.close();
			}
		});
	}
});
