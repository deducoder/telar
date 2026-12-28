import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const settled = (page: Awaited<ReturnType<typeof openFixture>>) => page.raw.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running'));
const fill = async (page: Awaited<ReturnType<typeof openFixture>>, selector: string) => (await page.style(selector, ['backgroundColor'])).backgroundColor;

describe.each(behaviorThemes)('primary icon button in %s', (theme) => {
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

describe.each(behaviorThemes)('disabled primary icon button in %s', (theme) => {
	it('is the primary one at half, as the disabled primary text button, and does not change when marked hovered or pressed', async () => {
		const page = await openFixture('IconPrimaryFixture', { theme });
		try {
			const read = (selector: string) => page.style(selector, ['backgroundColor', 'color', 'opacity']);
			const off = await read('#text-off');
			expect(off).toEqual({ ...(await read('#text')), opacity: '0.5' });
			for (const one of ['#icon-off', '#icon-off-active', '#icon-native-off']) expect(await read(one), one).toEqual(off);
			expect(await page.style('#icon-off', ['width', 'height', 'borderRadius', 'cursor'])).toEqual({
				...(await page.style('#icon', ['width', 'height', 'borderRadius'])),
				cursor: 'not-allowed'
			});
		} finally {
			await page.close();
		}
	});

	it('does not change under the pointer', async () => {
		const page = await openFixture('IconPrimaryFixture', { theme });
		try {
			const rest = await fill(page, '#icon-off');
			const box = await page.rect('#icon-off');
			await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
			await settled(page);
			expect(await fill(page, '#icon-off')).toBe(rest);
			expect(rest).not.toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});
});

describe.each(behaviorThemes)('busy primary icon button in %s', (theme) => {
	it('keeps the fill and the size of the one at rest, draws the ring in its text color and in the box of its icon and ignores the pointer', async () => {
		const page = await openFixture('IconBusyFixture', { theme });
		try {
			const read = (selector: string) => page.style(selector, ['backgroundColor', 'color', 'width', 'height']);
			expect(await read('#icon-busy')).toEqual(await read('#icon'));
			const spin = await page.style('#icon-busy .t-spin', ['backgroundColor', 'width', 'height']);
			expect(spin).toEqual({ backgroundColor: (await read('#icon')).color, width: '24px', height: '24px' });
			expect(await page.style('#icon-busy', ['pointerEvents', 'cursor'])).toEqual({ pointerEvents: 'none', cursor: 'default' });
		} finally {
			await page.close();
		}
	});
});
