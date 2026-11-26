import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openManual } from './browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
/** Every page of components written from its board: each of its examples is checked. */
const boards = readdirSync(fileURLToPath(new URL('./playground/manual/docs/', import.meta.url)))
	.filter((name) => name.endsWith('.ts') && name !== 'types.ts')
	.map((name) => `components/${name.replace(/\.ts$/, '')}`);
describe('an example of the manual wider than the phone', () => {
	it('slides sideways inside its box to its last element, on every page of components, and the page never goes sideways', async () => {
		expect(boards.length).toBeGreaterThan(10);
		const wide: string[] = [];
		const failures: Record<string, string[]> = {};
		for (const path of boards) {
			const page = await openManual(path, PHONE);
			try {
				await page.raw.waitForSelector('[data-stage]');
				const found = await page.raw.evaluate(async () => {
					const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
					const wide: string[] = [];
					const failures: string[] = [];
					// A box that covers its screen (a sheet, a veil) draws its layer inside it and clips it on purpose
					for (const stage of document.querySelectorAll<HTMLElement>('[data-stage]:not(.screen)')) {
						const demo = stage.closest('[data-demo]')!.getAttribute('data-demo')!;
						stage.scrollIntoView({ block: 'center' });
						stage.scrollLeft = 0;
						await frame();
						/** What the example draws loose in its box: not what a piece inside it clips or slides on its own, nor a layer over the screen. */
						const loose = [...stage.querySelectorAll<Element>('*')].filter((el) => {
							const box = el.getBoundingClientRect();
							if (!box.width || !box.height) return false;
							for (let up: Element | null = el; up && up !== stage; up = up.parentElement) {
								const style = getComputedStyle(up);
								if (style.position === 'fixed' || (up !== el && style.overflowX !== 'visible')) return false;
							}
							return true;
						});
						// The box slides only sideways: what it shows from top to bottom is not cut
						if (stage.scrollHeight > stage.clientHeight + 1) failures.push(`${demo}: it slides ${stage.scrollHeight - stage.clientHeight}px up and down`);
						if (!loose.length) continue;
						const view = () => {
							const box = stage.getBoundingClientRect();
							return { left: box.left + stage.clientLeft, right: box.left + stage.clientLeft + stage.clientWidth };
						};
						const left = Math.min(...loose.map((el) => el.getBoundingClientRect().left));
						const right = Math.max(...loose.map((el) => el.getBoundingClientRect().right));
						const at = view();
						if (left >= at.left - 0.5 && right <= at.right + 0.5) continue;
						wide.push(demo);
						// Its first element is whole before it slides: nothing is cut on its left, where no slide reaches
						if (left < at.left - 0.5) failures.push(`${demo}: its first element starts ${Math.round(at.left - left)}px before its box`);
						// It slides to its end, and its last element is then whole inside the box
						stage.scrollLeft = stage.scrollWidth;
						await frame();
						const last = loose.reduce((a, b) => (b.getBoundingClientRect().right > a.getBoundingClientRect().right ? b : a));
						const end = last.getBoundingClientRect().right;
						if (stage.scrollLeft <= 0 || end > view().right + 0.5) failures.push(`${demo}: slid ${stage.scrollLeft}px of ${stage.scrollWidth - stage.clientWidth}, its last element ends ${Math.round(end - view().right)}px past its box`);
						stage.scrollLeft = 0;
					}
					// The page itself never goes sideways
					if (document.documentElement.scrollWidth > innerWidth || scrollX !== 0) failures.push(`the page is ${document.documentElement.scrollWidth}px wide in ${innerWidth}px`);
					return { wide, failures };
				});
				wide.push(...found.wide.map((demo) => `${path} ${demo}`));
				if (found.failures.length) failures[path] = found.failures;
			} finally {
				await page.close();
			}
		}
		// The States of Buttons is one of them: its five columns do not fit a phone
		expect(wide).toContain('components/buttons states');
		expect(failures).toEqual({});
	}, 300000);

	it('slides under a finger on the States of Buttons to its Disabled column, and the page stays where it was', async () => {
		// WebKit of Playwright cannot drag a finger and has no wheel on a phone: there the engine itself slides the box under a
		// sideways wheel on a page of the same width, and on the phone nothing between a button and its box stops a finger
		const page = await openManual('components/buttons', nativeTouch() ? PHONE : { width: PHONE.width, height: PHONE.height });
		try {
			const stage = page.raw.locator('[data-demo="states"] [data-stage]');
			await stage.scrollIntoViewIfNeeded();
			const box = (await stage.boundingBox())!;
			const before = await page.raw.evaluate(() => ({ x: scrollX, y: Math.round(scrollY) }));
			const y = box.y + box.height / 2;
			if (nativeTouch()) {
				for (let i = 0; i < 3; i++) await page.swipe({ x: box.x + box.width - 40, y }, { x: box.x + 40, y }, 12);
			} else {
				await page.raw.mouse.move(box.x + box.width / 2, y);
				for (let i = 0; i < 3; i++) await page.raw.mouse.wheel(200, 0);
			}
			await page.raw.waitForTimeout(500);
			const after = await stage.evaluate((stage) => ({ slid: stage.scrollLeft, max: stage.scrollWidth - stage.clientWidth }));
			expect(after.slid).toBeGreaterThan(0);
			expect(after.slid).toBeGreaterThanOrEqual(after.max - 1);
			// The Focus and Disabled columns are whole in the box
			const view = (await stage.boundingBox())!;
			for (const name of ['Focus', 'Disabled']) {
				const button = (await page.raw.locator('[data-demo="states"] button', { hasText: name }).last().boundingBox())!;
				expect(button.x, name).toBeGreaterThanOrEqual(view.x);
				expect(button.x + button.width, name).toBeLessThanOrEqual(view.x + view.width + 0.5);
			}
			expect(await page.raw.evaluate(() => ({ x: scrollX, y: Math.round(scrollY) }))).toEqual(before);
		} finally {
			await page.close();
		}
		if (nativeTouch()) return;
		const phone = await openManual('components/buttons', PHONE);
		try {
			const blocked = await phone.raw.locator('[data-demo="states"] [data-stage]').evaluate((stage) => {
				const blocked: string[] = [];
				for (const button of stage.querySelectorAll('button'))
					for (let up: Element | null = button; up && up !== stage.parentElement; up = up.parentElement) {
						const action = getComputedStyle(up).touchAction;
						if (action !== 'auto' && action !== 'manipulation' && !action.includes('pan-x')) blocked.push(`${up.className}: ${action}`);
					}
				return blocked;
			});
			expect(blocked).toEqual([]);
			expect(await phone.style('[data-demo="states"] [data-stage]', ['overflowX'])).toEqual({ overflowX: 'auto' });
		} finally {
			await phone.close();
		}
	}, 60000);
});

describe('the Code display example of Feedback in the manual', () => {
	/** Each code of the example and its card: the compact one is its own card; the others sit in the bordered box around them. */
	const codes = (page: Awaited<ReturnType<typeof openManual>>) =>
		page.raw.locator('[data-demo="code-display"] [data-stage] .t-code').evaluateAll((all) =>
			all.map((code) => {
				const card = (code.classList.contains('t-code--compact') ? code : code.parentElement!).getBoundingClientRect();
				const stage = code.closest('[data-stage]')!.getBoundingClientRect();
				const parts = [...code.querySelectorAll('.t-qrtile, .t-qr, .val, .t-code-l, .t-iconbtn')];
				return {
					top: Math.round(card.top),
					tile: Math.round(code.querySelector('.t-qrtile')!.getBoundingClientRect().width),
					parts: parts.length,
					out: parts.flatMap((part) => {
						const box = part.getBoundingClientRect();
						const past = Math.max(card.left - box.left, box.right - card.right);
						return past > 0.5 ? [`${part.getAttribute('class')} goes ${Math.round(past)}px past its card`] : [];
					}),
					cardInStage: card.left >= stage.left - 0.5 && card.right <= stage.right + 0.5
				};
			})
		);

	for (const width of [320, 360, 390, 430]) {
		it(`shows every code whole inside its card on a phone at ${width}, with its QR at its size`, async () => {
			const page = await openManual('components/feedback', { ...PHONE, width });
			try {
				const found = await codes(page);
				expect(found.map((one) => one.parts)).toEqual([5, 5, 5]);
				expect(found.map((one) => one.out)).toEqual([[], [], []]);
				expect(found.map((one) => one.cardInStage)).toEqual([true, true, true]);
				expect(found.map((one) => one.tile)).toEqual([200, 200, 64]);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('keeps the two codes side by side on a desktop, as the canvas draws them', async () => {
		const page = await openManual('components/feedback', { width: 1440, height: 900 });
		try {
			const [waiting, ready] = await codes(page);
			expect(ready.top).toBe(waiting.top);
			expect([waiting.out, ready.out]).toEqual([[], []]);
		} finally {
			await page.close();
		}
	}, 60000);
});
