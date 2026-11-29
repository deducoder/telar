import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
const settle = (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.raw.waitForFunction(() => document.querySelector('.t-fab')!.getAnimations({ subtree: true }).length === 0);

async function fold(page: Awaited<ReturnType<typeof openFixture>>) {
	await page.scrollTo(200);
	await page.raw.waitForFunction(() => document.querySelector('.t-fab')!.classList.contains('is-collapsed'));
	await settle(page);
}

describe('Fab folding', () => {
	it('is drawn by three pieces and sets how far to fold from its own measures', async () => {
		const page = await openFixture('FabFixture', phone);
		try {
			const info = await page.evaluate(() => {
				const fab = document.querySelector<HTMLElement>('.t-fab')!;
				return {
					pieces: [...fab.children].map((child) => child.getAttribute('class') ?? '').filter((name) => name.startsWith('t-fab-')),
					width: fab.offsetWidth,
					fold: fab.style.getPropertyValue('--t-fold'),
					span: fab.style.getPropertyValue('--t-span')
				};
			});
			expect(info.pieces).toEqual(['t-fab-l', 't-fab-m', 't-fab-r']);
			expect(info.fold).toBe(`${info.width - 73}px`);
			expect(info.span).toBe(`${info.width - 56}px`);
		} finally {
			await page.close();
		}
	});

	it('keeps its layout width when it folds and ends as a circle on the right', async () => {
		const page = await openFixture('FabFixture', phone);
		try {
			const before = await page.rect('.t-fab');
			await fold(page);
			const after = await page.rect('.t-fab');
			expect(after.width).toBeCloseTo(before.width, 0);
			const left = await page.rect('.t-fab-l');
			const right = await page.rect('.t-fab-r');
			// The pieces cover the whole box of the button, border included.
			expect(Math.abs(right.right - after.right)).toBeLessThanOrEqual(1.5);
			expect(Math.abs(left.left - (after.right - 56))).toBeLessThanOrEqual(1.5);
			const icon = await page.rect('.t-fab > .t-ico');
			expect(Math.abs(icon.left + icon.width / 2 - (after.right - 28))).toBeLessThanOrEqual(1.5);
		} finally {
			await page.close();
		}
	});

	it('folds into a true 56 circle with its icon in the middle and keeps its 56 height when open', async () => {
		const page = await openFixture('FabFixture', phone);
		try {
			const open = await page.rect('.t-fab');
			expect(open.height).toBe(56);
			expect((await page.rect('.t-fab-l')).height).toBe(56);
			await fold(page);
			const fab = await page.rect('.t-fab');
			const left = await page.rect('.t-fab-l');
			const right = await page.rect('.t-fab-r');
			for (const piece of [left, right]) {
				expect(piece.width).toBe(56);
				expect(piece.height).toBe(56);
			}
			expect(Math.abs(left.left - right.left)).toBeLessThanOrEqual(0.5);
			expect(Math.abs(right.right - fab.right)).toBeLessThanOrEqual(0.5);
			expect(left.top).toBeCloseTo(fab.top, 0);
			const icon = await page.rect('.t-fab > .t-ico');
			expect(Math.abs(icon.left + icon.width / 2 - (right.left + 28))).toBeLessThanOrEqual(0.5);
			expect(Math.abs(icon.top + icon.height / 2 - (right.top + 28))).toBeLessThanOrEqual(0.5);
		} finally {
			await page.close();
		}
	});

	it('only moves with transform and opacity, and the label fades in 120 ms only when folding', async () => {
		const page = await openFixture('FabFixture', phone);
		try {
			const props = await page.evaluate(() => {
				const get = (selector: string) => getComputedStyle(document.querySelector(selector)!).transitionProperty;
				return [get('.t-fab'), get('.t-fab .lbl'), get('.t-fab > .t-ico'), get('.t-fab-l')];
			});
			for (const property of props) expect(property).not.toMatch(/padding|gap|max-width|width/);
			await fold(page);
			const label = await page.evaluate(() => {
				const style = getComputedStyle(document.querySelector('.t-fab .lbl')!);
				return { property: style.transitionProperty, duration: style.transitionDuration, opacity: style.opacity };
			});
			expect(label.opacity).toBe('0');
			expect(label.property).toContain('opacity');
			expect(label.duration.split(', ')).toContain('0.12s');
		} finally {
			await page.close();
		}
	});

	it('casts its shadow as a filter of the wrap, not as a box-shadow of the button', async () => {
		const page = await openFixture('FabFixture', phone);
		try {
			const style = await page.evaluate(() => ({
				filter: getComputedStyle(document.querySelector('.t-fab-wrap')!).filter,
				shadow: getComputedStyle(document.querySelector('.t-fab')!).boxShadow
			}));
			expect(style.filter).toContain('drop-shadow');
			expect(style.shadow).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('is the same as a link', async () => {
		const page = await openFixture('FabFixture', { ...phone, props: { href: '/new' } });
		try {
			const info = await page.evaluate(() => {
				const fab = document.querySelector<HTMLElement>('.t-fab')!;
				return { tag: fab.tagName, pieces: fab.querySelectorAll(':scope > [class^="t-fab-"]').length, span: fab.style.getPropertyValue('--t-span') };
			});
			expect(info.tag).toBe('A');
			expect(info.pieces).toBe(3);
			expect(info.span).not.toBe('');
		} finally {
			await page.close();
		}
	});
});
