import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/** A page the browser does not give the clipboard, with a text to select and a field to write in beside what copies. It writes down what the old command takes. */
const open = async () => {
	const page = await openFixture('CodeBlockComponentFixture', { width: 1280, height: 800 });
	await page.raw.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
		document.querySelector('.telar')!.insertAdjacentHTML('afterbegin', '<p id="read">Un párrafo que la persona seleccionó.</p><input id="write" value="lo que escribe" />');
		Object.assign(window, { copied: [] });
		document.addEventListener('copy', () => (window as unknown as { copied: string[] }).copied.push((document.activeElement as HTMLTextAreaElement).value));
	});
	return page;
};
const copies = (page: Page) => page.raw.evaluate(() => (window as unknown as { copied: string[] }).copied.length);
const selection = (page: Page) =>
	page.raw.evaluate(() => {
		const { anchorOffset, focusOffset } = getSelection()!;
		return { text: String(getSelection()), from: anchorOffset, to: focusOffset };
	});

describe('copying with the old command', () => {
	it('leaves the text that was selected in the page selected, from where it was started to where it ended', async () => {
		const page = await open();
		try {
			for (const [from, to] of [[3, 10], [10, 3]]) {
				await page.raw.evaluate(([from, to]) => {
					const text = document.querySelector('#read')!.firstChild!;
					getSelection()!.setBaseAndExtent(text, from, text, to);
				}, [from, to]);
				const before = await selection(page);
				expect(before).toEqual({ text: 'párrafo', from, to });
				const done = await copies(page);
				await page.raw.locator('.t-codeblock-head > .t-iconbtn').first().click();
				await expect.poll(() => copies(page)).toBe(done + 1);
				expect(await selection(page)).toEqual(before);
				expect(await page.raw.evaluate(() => document.activeElement?.className)).toContain('t-iconbtn');
			}
		} finally {
			await page.close();
		}
	});

	it('leaves the field that was being written with its focus and its cursor, as in Safari, where a button takes no focus', async () => {
		const page = await open();
		try {
			await page.raw.evaluate(() => {
				const field = document.querySelector<HTMLInputElement>('#write')!;
				field.focus();
				field.setSelectionRange(3, 6);
				document.querySelector<HTMLElement>('.t-codeblock-head > .t-iconbtn')!.click();
			});
			await expect.poll(() => copies(page)).toBe(1);
			expect(await page.raw.evaluate(() => {
				const field = document.activeElement as HTMLInputElement;
				return [field.id, field.selectionStart, field.selectionEnd];
			})).toEqual(['write', 3, 6]);
			await page.raw.keyboard.type('X');
			expect(await page.raw.inputValue('#write')).toBe('lo X escribe');
		} finally {
			await page.close();
		}
	});

	/** Copies with the button in the middle of the screen, far below the start of a long page, and says where the page was before and after. */
	const scrolled = async (page: Page, prepare: () => void) => {
		await page.raw.evaluate(() => {
			const block = document.querySelector<HTMLElement>('.t-codeblock')!;
			const box = document.createElement('div');
			box.id = 'box';
			box.style.cssText = 'padding:2000px 0';
			block.replaceWith(box);
			box.append(block);
		});
		// From the end of the page, so that what takes the focus has to be brought into view. WebKit does it a moment later, with or without
		// a copy: it ends before the page is moved
		await page.raw.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
		await page.raw.evaluate(prepare);
		await page.raw.waitForFunction(() => {
			const { top, bottom } = document.activeElement!.getBoundingClientRect();
			return document.activeElement === document.body || (bottom > 0 && top < innerHeight);
		});
		await page.quiet();
		const places = () => page.raw.evaluate(() => ({ y: scrollY, top: document.querySelector('.t-codeblock')!.getBoundingClientRect().top }));
		await page.raw.evaluate(() => document.querySelector('.t-codeblock')!.scrollIntoView({ block: 'center' }));
		const before = await places();
		expect(before.y).toBeGreaterThan(1000);
		// As in Safari, where a button takes no focus: what had it keeps it
		await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-codeblock-head > .t-iconbtn')!.click());
		await expect.poll(() => copies(page)).toBe(1);
		return { before, after: await places() };
	};

	for (const [what, prepare] of [
		['the field that was being written is out of sight', () => document.querySelector<HTMLInputElement>('#write')!.focus()],
		['the text selected in the page is out of sight', () => getSelection()!.selectAllChildren(document.querySelector('#read')!)],
		['the button is in a box that moves, where a fixed field goes with the box', () => (document.querySelector<HTMLElement>('#box')!.style.transform = 'translateY(0)')]
	] as [string, () => void][])
		it(`does not move the page when ${what}`, async () => {
			const page = await open();
			try {
				const { before, after } = await scrolled(page, prepare);
				expect(after).toEqual(before);
			} finally {
				await page.close();
			}
		});
});
