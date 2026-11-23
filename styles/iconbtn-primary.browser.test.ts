import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const settled = (page: Awaited<ReturnType<typeof openFixture>>) => page.raw.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running'));
const fill = async (page: Awaited<ReturnType<typeof openFixture>>, selector: string) => (await page.style(selector, ['backgroundColor'])).backgroundColor;

describe.each(['light', 'dark'])('primary icon button in %s', (theme) => {
	it('hovers like the primary button, over the accent', async () => {
		const page = await openFixture('IconPrimaryFixture', { theme });
		try {
			const rest = await fill(page, '#icon');
			expect(rest).toBe(await fill(page, '#text'));
			const box = await page.rect('#icon');
			await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
			await settled(page);
			const hovered = await fill(page, '#icon');
			expect(hovered).not.toBe(rest);
			const text = await page.rect('#text');
			await page.raw.mouse.move(text.left + text.width / 2, text.top + text.height / 2);
			await settled(page);
			expect(hovered).toBe(await fill(page, '#text'));
		} finally {
			await page.close();
		}
	});

	it('is pressed like the primary button, over the accent', async () => {
		const page = await openFixture('IconPrimaryFixture', { theme });
		try {
			expect(await fill(page, '#icon-active')).toBe(await fill(page, '#text-active'));
			expect(await fill(page, '#icon-active')).not.toBe(await fill(page, '#icon'));
		} finally {
			await page.close();
		}
	});
});
