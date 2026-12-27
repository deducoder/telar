import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { playing, type Playing } from '../../../tests/browser/motion';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
const sheetOf = (all: Playing[]) => all.find((one) => one.layer.includes('t-sheet') && !one.layer.includes('from-'));
const veilOf = (all: Playing[]) => all.find((one) => one.layer.includes('t-veil'));

describe('the line under the title in the head of a sheet', () => {
	it('shows it under the title', async () => {
		const page = await openFixture('SwitchesSheetFixture', { ...phone, props: { mixed: 'yes' } });
		try {
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')?.getAnimations().length === 0);
			const title = await page.rect('.t-sheet-head h4');
			const subtitle = await page.rect('.t-sheet-head div > span');
			expect(subtitle.top).toBeGreaterThanOrEqual(title.bottom);
			expect(await page.evaluate(() => document.querySelector('.t-sheet-head div > span')!.textContent)).toBe('Agenda');
		} finally {
			await page.close();
		}
	});
});

describe('Sheet movement of the canvas', () => {
	it('opens by rising from below in 400 ms while the veil appears', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('#open').click()`))) as Playing[];
			expect(sheetOf(all)).toMatchObject({ duration: 400 });
			expect(sheetOf(all)!.frames.join(' ')).toContain('translateY');
			expect(veilOf(all)?.duration).toBe(400);
		} finally {
			await page.close();
		}
	});

	it('closes by going down in 260 ms while the veil leaves', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('.t-sheet-head button').click()`))) as Playing[];
			expect(sheetOf(all)).toMatchObject({ duration: 260 });
			expect(sheetOf(all)!.frames.join(' ')).toContain('translateY');
			expect(veilOf(all)?.duration).toBe(260);
		} finally {
			await page.close();
		}
	});

	it('leaves accelerating: it has covered little of its way after a quarter of the time', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('.t-sheet-head button').click()`))) as Playing[];
			const sheet = sheetOf(all)!;
			const at = (index: number) => parseFloat(sheet.frames[index].match(/translateY\((-?[\d.]+)%\)/)![1]);
			const quarter = Math.round((sheet.frames.length - 1) / 4);
			// --ease-out covers 78 % in the first quarter; --ease-in about 5 %.
			expect(at(quarter)).toBeLessThan(10);
			expect(at(sheet.frames.length - 1)).toBeCloseTo(100, 0);
		} finally {
			await page.close();
		}
	});

	it('enters a section without moving anything: nothing slides in, the sheet stays and the veil stays', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const transform = () => page.evaluate(() => getComputedStyle(document.querySelector('.t-sheet')!).transform);
			const resting = await transform();
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('#open-section').click()`))) as Playing[];
			expect(all.filter((one) => one.layer.includes('from-right') || one.layer.includes('t-veil'))).toEqual([]);
			expect(all.filter((one) => one.layer.includes('t-sheet'))).toEqual([]);
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Section');
			const at = await page.rect('.t-sheet');
			expect(at.left).toBe(0);
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await transform()).toBe(resting);
		} finally {
			await page.close();
		}
	});

	it('lets go with the same 400 ms ease, not with a jump', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const grab = await page.rect('.t-sheet .grab');
			const finger = await page.finger();
			await finger.down({ x: grab.left + grab.width / 2, y: grab.top + 2 });
			await finger.move({ x: grab.left + grab.width / 2, y: grab.top + 12 });
			await finger.move({ x: grab.left + grab.width / 2, y: grab.top + 22 });
			await page.raw.waitForTimeout(200);
			const dragging = await page.evaluate(() => getComputedStyle(document.querySelector('.t-sheet')!).transitionDuration);
			await finger.up();
			const after = await page.evaluate(() => {
				const style = getComputedStyle(document.querySelector('.t-sheet')!);
				return `${style.transitionProperty} ${style.transitionDuration}`;
			});
			expect(dragging).toBe('0s');
			expect(after).toBe('transform 0.4s');
		} finally {
			await page.close();
		}
	});

	it('comes back with the spring after a short drag, in 400 ms', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const grab = await page.rect('.t-sheet .grab');
			const x = grab.left + grab.width / 2;
			const finger = await page.finger();
			await finger.down({ x, y: grab.top + 2 });
			await finger.move({ x, y: grab.top + 20 });
			await finger.move({ x, y: grab.top + 40 });
			await page.raw.waitForTimeout(400);
			await finger.up();
			const after = await page.evaluate(() => {
				const style = getComputedStyle(document.querySelector('.t-sheet')!);
				return { duration: style.transitionDuration, curve: style.transitionTimingFunction };
			});
			expect(after.duration).toBe('0.4s');
			expect(after.curve.startsWith('linear(')).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('moves a quarter of the finger when an expanded sheet is pulled up', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			await page.swipe({ x, y: head.top + 4 }, { x, y: head.top - 140 });
			await page.raw.waitForFunction(() => {
				const sheet = document.querySelector('.t-sheet')!;
				return sheet.getAnimations().length === 0 && Math.abs(sheet.getBoundingClientRect().top - 24) < 1;
			});
			const high = await page.rect('.t-sheet .t-sheet-head h4');
			const finger = await page.finger();
			await finger.down({ x, y: high.top + 4 });
			await finger.move({ x, y: high.top - 20 });
			await finger.move({ x, y: high.top - 40 });
			await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('.t-sheet')!).transform.endsWith(', -11)'));
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it('goes down from where it was let go when it was dragged far', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const rest = (await page.rect('.t-sheet')).top;
			const grab = await page.rect('.t-sheet .grab');
			const x = grab.left + grab.width / 2;
			const finger = await page.finger();
			await finger.down({ x, y: grab.top + 2 });
			await finger.move({ x, y: grab.top + 120 });
			await finger.move({ x, y: grab.top + 240 });
			await finger.up();
			// The exit starts from where the sheet was let go, not from its resting place.
			const first = await page.raw.evaluate(`(async () => {
				await new Promise((resolve) => requestAnimationFrame(resolve));
				return document.querySelector('.t-sheet').getBoundingClientRect().top;
			})()`);
			expect(first as number).toBeGreaterThan(rest + 150);
		} finally {
			await page.close();
		}
	});

	it('grows upward in 400 ms when it expands', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			const finger = await page.finger();
			await finger.down({ x, y: head.top + 4 });
			await finger.move({ x, y: head.top - 40 });
			await finger.move({ x, y: head.top - 120 });
			// Catches the transition at the moment it starts and holds it, so how long the page takes to frame it cannot let it end first.
			await page.raw.evaluate(`(() => {
				const sheet = document.querySelector('.t-sheet');
				window.__grown = [];
				sheet.addEventListener('transitionrun', () => {
					for (const animation of sheet.getAnimations()) {
						animation.pause();
						window.__grown.push({ property: animation.transitionProperty, duration: animation.effect.getTiming().duration });
					}
				});
			})()`);
			await finger.up();
			await page.raw.waitForFunction(() => (window as unknown as { __grown: unknown[] }).__grown.length > 0);
			const grown = (await page.raw.evaluate(`window.__grown`)) as { property: string; duration: number }[];
			expect(grown).toContainEqual({ property: 'transform', duration: 400 });
		} finally {
			await page.close();
		}
	});

	it('only fades, in 120 ms, when the person asks for less motion', async () => {
		const page = await openFixture('SheetMotionFixture', { ...phone, reducedMotion: true });
		try {
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('#open').click()`))) as Playing[];
			const fades = all.filter((one) => one.layer.includes('t-sheet') && one.frames.length > 2);
			expect(fades.map((one) => one.duration)).toEqual([120]);
			expect(fades.map((one) => one.frames.join(' ')).join(' ')).not.toContain('translate');
		} finally {
			await page.close();
		}
	});
});

describe('sheet exit', () => {
	it('uses --ease-exit, which keeps accelerating: it has covered less than a tenth of its way after a quarter of the time and leaves faster than it comes', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			expect(await page.variable('.telar', '--motion-exit')).toBe('260ms');
			expect(await page.variable('.telar', '--ease-exit')).toBe('cubic-bezier(.4,0,.7,.4)');
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('.t-sheet-head button').click()`))) as Playing[];
			const sheet = sheetOf(all)!;
			expect(sheet.duration).toBe(260);
			const at = (index: number) => parseFloat(sheet.frames[index].match(/translateY\((-?[\d.]+)%\)/)![1]);
			expect(at(Math.round((sheet.frames.length - 1) / 4))).toBeLessThan(10);
			expect(at(Math.round((sheet.frames.length - 1) / 2))).toBeLessThan(45);
		} finally {
			await page.close();
		}
	});

	it('leaves in 150 ms as the dialog does on a desktop', async () => {
		const page = await openFixture('SheetMotionFixture', { width: 1100, height: 760 });
		try {
			await page.raw.click('#open');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('.t-sheet-head button').click()`))) as Playing[];
			expect(sheetOf(all)!.duration).toBe(150);
		} finally {
			await page.close();
		}
	});
});
