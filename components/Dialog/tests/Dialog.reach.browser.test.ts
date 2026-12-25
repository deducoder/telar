import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

async function opened(fixture: string, props: Record<string, string>): Promise<Page> {
	const page = await openFixture(fixture, { width: 1280, height: 600, props });
	page.raw.setDefaultTimeout(5000);
	await page.raw.focus('#open');
	await page.raw.keyboard.press('Enter');
	await still(page, 1);
	return page;
}
/** Waits until there are that many dialogs and none moves. */
const still = (page: Page, count: number) =>
	page.raw.waitForFunction((many) => {
		const all = [...document.querySelectorAll('.t-dialog')];
		return all.length === many && all.every((one) => one.getAnimations().length === 0);
	}, count);
const focused = (page: Page) => page.raw.evaluate(() => document.activeElement!.id || document.activeElement!.className || document.activeElement!.tagName);

describe('the focus of a Dialog with something a person cannot reach', () => {
	for (const kind of ['hidden', 'none', 'invisible', 'inert', 'fieldset', 'closed']) {
		it(`starts on its first field and goes round with Tab: ${kind} first`, async () => {
			const page = await opened('DialogReachFixture', { first: kind });
			try {
				await expect.poll(() => focused(page)).toBe('f');
				await page.raw.keyboard.press('Shift+Tab');
				expect(await focused(page)).toBe('g');
			} finally {
				await page.close();
			}
		});

		it(`goes round with Tab: ${kind} last`, async () => {
			const page = await opened('DialogReachFixture', { last: kind });
			try {
				await expect.poll(() => focused(page)).toBe('f');
				await page.raw.keyboard.press('Tab');
				await page.raw.keyboard.press('Tab');
				expect(await focused(page)).toBe('f');
			} finally {
				await page.close();
			}
		});
	}
});

describe('a Dialog that asks before it closes, with another one', () => {
	for (const place of ['before', 'after', 'inside']) {
		for (const order of ['question', 'task', 'later']) {
			it(`gives the focus back to what opened the task when both close: question ${place}, ${order} first`, async () => {
				const page = await opened('DialogLeaveFixture', { place, order });
				try {
					await expect.poll(() => focused(page)).toBe('name');
					await page.raw.keyboard.press('Escape');
					await still(page, 2);
					await expect.poll(() => focused(page)).toBe('stay');
					await page.raw.keyboard.press('Tab');
					await page.raw.keyboard.press('Enter');
					await still(page, 0);
					expect(await focused(page)).toBe('open');
				} finally {
					await page.close();
				}
			});
		}

		it(`goes back to the task when the person stays: question ${place}`, async () => {
			const page = await opened('DialogLeaveFixture', { place });
			try {
				await expect.poll(() => focused(page)).toBe('name');
				await page.raw.keyboard.press('Escape');
				await still(page, 2);
				// Written before the task, the question is under it
				const box = await page.rect('#says');
				expect(await page.raw.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[role="alertdialog"]'), [box.left + 4, box.top + 4])).toBe(place !== 'before');
				await page.raw.keyboard.press('Enter');
				await still(page, 1);
				expect(await focused(page)).toBe('name');
			} finally {
				await page.close();
			}
		});
	}
});
