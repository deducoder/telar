import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';
import { curve } from '../../../tests/browser/motion';

afterAll(closeHarness);

const RED = '255,0,0';
const GREEN = '0,255,0';
const BLUE = '0,0,255';
const YELLOW = '255,255,0';

interface Read {
	name: string; bytes: number;
	type: string;
	width: number;
	height: number;
	colors: string[];
}

async function open(shape: string, options: { reducedMotion?: boolean; type?: string; clear?: boolean; busy?: number } = {}) {
	const page = await openFixture('CropFrameFixture', { props: { shape, ...(options.type ? { type: options.type } : {}), ...(options.clear ? { clear: '1' } : {}) }, reducedMotion: options.reducedMotion, width: 360, height: 700, busy: options.busy });
	await page.raw.waitForSelector('#stage[data-ready="1"]');
	return page;
}

/** Where the image is, from the circle: what it leaves over on each side of it. All are 0 or more when there is no gap. */
async function over(page: FixturePage) {
	const [img, ring] = [await page.rect('.t-crop-img'), await page.rect('.t-crop-ring')];
	return { left: ring.left - img.left, right: img.right - ring.right, top: ring.top - img.top, bottom: img.bottom - ring.bottom, ring, img };
}

const round = (value: number) => Math.round(value * 10) / 10;
/** A JPEG does not keep a color to the unit. */
const near = (colors: string[], to: string[]) => colors.map((color, i) => color.split(',').every((part, at) => Math.abs(Number(part) - Number(to[i].split(',')[at])) < 12));
const ALL = [true, true, true, true];
const read = (page: FixturePage, maxBytes?: number) => page.evaluate<Read>(`window.read(${maxBytes ?? ''})` as never);
const zoomIn = '.t-crop-zoom button[aria-label="Acercar"]';
const zoomOut = '.t-crop-zoom button[aria-label="Alejar"]';

/** A tap on a button and the end of its transition. */
async function tap(page: FixturePage, selector: string) {
	await page.raw.click(selector);
	await page.settled();
}

/** Drags the image by `dx`, `dy` without letting it go. */
async function hold(page: FixturePage, dx: number, dy: number) {
	const view = await page.rect('.t-crop-view');
	const from = { x: view.left + view.width / 2, y: view.top + view.height / 2 };
	await page.raw.mouse.move(from.x, from.y);
	await page.raw.mouse.down();
	await page.raw.mouse.move(from.x + dx / 2, from.y + dy / 2);
	await page.raw.mouse.move(from.x + dx, from.y + dy);
}

/** Drags the image by `dx`, `dy`, lets it go and waits for it to settle in its place. */
async function drag(page: FixturePage, dx: number, dy: number) {
	await hold(page, dx, dy);
	await page.raw.mouse.up();
	await page.raw.waitForFunction(() => !document.querySelector('.t-crop-img.is-settling'));
}


describe('CropFrame', () => {
	it('is a square with a circle 24 inside it and the veil over what stays out', async () => {
		const page = await open('wide');
		try {
			const [view, ring] = [await page.rect('.t-crop-view'), await page.rect('.t-crop-ring')];
			expect([view.width, view.height]).toEqual([328, 328]);
			expect([ring.left - view.left, ring.top - view.top, ring.width, ring.height]).toEqual([24, 24, 280, 280]);
			expect(parseFloat((await page.style('.t-crop-ring', ['borderTopLeftRadius'])).borderTopLeftRadius)).toBeGreaterThanOrEqual(140);
			const veil = await page.variable('.t-crop-ring', '--veil');
			expect(veil).not.toBe('');
			expect((await page.style('.t-crop-ring', ['boxShadow'])).boxShadow).toMatch(/0px 0px 0px 999px/);
			expect((await page.style('.t-crop-view', ['overflow', 'touchAction'])).overflow).toBe('hidden');
			expect((await page.style('.t-crop-view', ['touchAction'])).touchAction).toBe('none');
		} finally {
			await page.close();
		}
	});

	for (const [shape, wide, tall] of [['wide', 140, 0], ['tall', 0, 140], ['square', 0, 0]] as const) {
		it(`starts with a ${shape} image centered and filling the circle`, async () => {
			const page = await open(shape);
			try {
				const at = await over(page);
				expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([wide, wide, tall, tall]);
				expect(await page.raw.isDisabled(zoomOut)).toBe(true);
				expect(await page.raw.isDisabled(zoomIn)).toBe(false);
			} finally {
				await page.close();
			}
		});
	}

	it('moves the image with a drag and never leaves a gap inside the circle', async () => {
		const page = await open('wide');
		try {
			await drag(page, 60, 0);
			let at = await over(page);
			expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([80, 200, 0, 0]);
			await drag(page, 400, 90);
			at = await over(page);
			expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([0, 280, 0, 0]);
			await drag(page, -900, -90);
			at = await over(page);
			expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([280, 0, 0, 0]);
		} finally {
			await page.close();
		}
	});

	// A loaded machine paints few frames, far apart: the settling is read the moment it starts, which no machine can miss
	it.each([0, 250])('resists at a quarter past the edge of its circle while it is dragged, and settles with the spring in --motion-slide when it is let go, busy %i ms a frame', async (busy) => {
		const page = await open('wide', { busy });
		try {
			// The wide image reaches 140 to each side; 40 past that it goes only 10, following the finger with no transition.
			await hold(page, 180, 0);
			let at = await over(page);
			expect(round(at.left)).toBe(-10);
			expect((await page.style('.t-crop-img', ['transitionDuration'])).transitionDuration).toBe('0s');
			await page.raw.evaluate(() => {
				const img = document.querySelector('.t-crop-img')!;
				const watch = window as unknown as { __settling: Promise<Record<string, string>> };
				watch.__settling = new Promise((resolve) => {
					const seen = new MutationObserver(() => {
						if (!img.classList.contains('is-settling')) return;
						seen.disconnect();
						const style = getComputedStyle(img);
						resolve({ transitionProperty: style.transitionProperty, transitionDuration: style.transitionDuration, transitionTimingFunction: style.transitionTimingFunction });
					});
					seen.observe(img, { attributes: true, attributeFilter: ['class'] });
				});
			});
			await page.raw.mouse.up();
			const style = (await page.raw.evaluate(() => (window as unknown as { __settling: Promise<Record<string, string>> }).__settling)) as Record<string, string>;
			expect(style.transitionProperty).toBe('transform');
			expect(style.transitionDuration).toBe('0.4s');
			expect(curve(style.transitionTimingFunction)).toBe(curve(await page.variable('.telar', '--spring')));
			await page.raw.waitForFunction(() => !document.querySelector('.t-crop-img.is-settling'));
			at = await over(page);
			expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([0, 280, 0, 0]);
		} finally {
			await page.close();
		}
	});

	it('settles without a bounce with less motion', async () => {
		const page = await open('wide', { reducedMotion: true });
		try {
			await hold(page, 180, 0);
			await page.raw.mouse.up();
			await page.raw.evaluate(() => new Promise(requestAnimationFrame));
			const style = await page.style('.t-crop-img', ['transitionTimingFunction']);
			expect(curve(style.transitionTimingFunction)).toBe(curve(await page.variable('.telar', '--ease-out')));
			await page.raw.waitForFunction(() => !document.querySelector('.t-crop-img.is-settling'));
			const at = await over(page);
			expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([0, 280, 0, 0]);
		} finally {
			await page.close();
		}
	});

	it('grows with the button up to four times and shrinks back to filling the circle, with each button disabled at its end', async () => {
		const page = await open('square');
		try {
			const sizes: number[] = [];
			for (let i = 0; i < 6 && !(await page.raw.isDisabled(zoomIn)); i++) {
				await tap(page, zoomIn);
				sizes.push(round((await page.rect('.t-crop-img')).width / 280));
			}
			expect(sizes).toEqual([1.5, 2.3, 3.4, 4]);
			expect(await page.raw.isDisabled(zoomIn)).toBe(true);
			expect(await page.raw.isDisabled(zoomOut)).toBe(false);
			for (let i = 0; i < 6 && !(await page.raw.isDisabled(zoomOut)); i++) await tap(page, zoomOut);
			expect(round((await page.rect('.t-crop-img')).width / 280)).toBe(1);
			expect(await page.raw.isDisabled(zoomOut)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('shrinking an image moved to its edge brings it back so that no gap is left', async () => {
		const page = await open('square');
		try {
			await tap(page, zoomIn);
			await tap(page, zoomIn);
			await drag(page, 500, 500);
			let at = await over(page);
			expect([round(at.right), round(at.bottom)]).toEqual([350, 350]);
			await tap(page, zoomOut);
			await tap(page, zoomOut);
			at = await over(page);
			expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([0, 0, 0, 0]);
		} finally {
			await page.close();
		}
	});

	it('changes size between two fingers that part or close, within the same limits', async () => {
		const page = await open('square');
		try {
			const view = await page.rect('.t-crop-view');
			const [cx, cy] = [view.left + 164, view.top + 164];
			const fire = (type: string, id: number, x: number) =>
				page.raw.dispatchEvent('.t-crop-view', type, { pointerId: id, pointerType: 'touch', isPrimary: id === 11, clientX: x, clientY: cy, bubbles: true, button: 0 });
			await page.raw.evaluate(() => {
				const view = document.querySelector('.t-crop-view')!;
				view.setPointerCapture = () => {};
			});
			await fire('pointerdown', 11, cx - 20);
			await fire('pointerdown', 12, cx + 20);
			await fire('pointermove', 12, cx + 60);
			expect(round((await page.rect('.t-crop-img')).width / 280)).toBe(2);
			await fire('pointermove', 12, cx + 400);
			expect(round((await page.rect('.t-crop-img')).width / 280)).toBe(4);
			await fire('pointermove', 12, cx - 10);
			expect(round((await page.rect('.t-crop-img')).width / 280)).toBe(1);
			await fire('pointerup', 12, cx - 10);
			await fire('pointerup', 11, cx - 20);
			const at = await over(page);
			expect([at.left, at.right, at.top, at.bottom].map(round)).toEqual([0, 0, 0, 0]);
		} finally {
			await page.close();
		}
	});

	it('keeps following the finger left on it after a pinch, from where the pinch left it', async () => {
		const page = await open('square');
		try {
			const view = await page.rect('.t-crop-view');
			const [cx, cy] = [view.left + 164, view.top + 164];
			const fire = (type: string, id: number, x: number) =>
				page.raw.dispatchEvent('.t-crop-view', type, { pointerId: id, pointerType: 'touch', isPrimary: id === 11, clientX: x, clientY: cy, bubbles: true, button: 0 });
			await page.raw.evaluate(() => {
				const view = document.querySelector('.t-crop-view')!;
				view.setPointerCapture = () => {};
			});
			// Twice its size, then moved 40 to the right with one finger.
			await fire('pointerdown', 11, cx - 20);
			await fire('pointerdown', 12, cx + 20);
			await fire('pointermove', 12, cx + 60);
			await fire('pointerup', 12, cx + 60);
			await fire('pointermove', 11, cx + 20);
			// A pinch to four times its size takes it to 80 from the middle of the circle.
			await fire('pointerdown', 12, cx + 60);
			await fire('pointermove', 12, cx + 100);
			expect(round((await page.rect('.t-crop-img')).width / 280)).toBe(4);
			await fire('pointerup', 12, cx + 100);
			// The finger left on it goes 10 more, and so does the image, from 80: the reach at four times is 420 to each side.
			await fire('pointermove', 11, cx + 30);
			expect(round((await over(page)).left)).toBe(420 - 90);
			await fire('pointerup', 11, cx + 30);
		} finally {
			await page.close();
		}
	});

	it('is named for a screen reader, takes the focus and moves with the arrows; its buttons have the names the product gives', async () => {
		const page = await open('wide');
		try {
			expect(await page.attribute('.t-crop-view', 'aria-label')).toBe('Mueve la foto');
			expect(await page.attribute('.t-crop-view', 'role')).toBe('group');
			expect(await page.raw.locator('.t-crop-zoom button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')))).toEqual(['Alejar', 'Acercar']);
			await page.raw.focus('.t-crop-view');
			await page.raw.keyboard.press('ArrowRight');
			let at = await over(page);
			expect([round(at.left), round(at.right)]).toEqual([156, 124]);
			await page.raw.keyboard.press('ArrowLeft');
			await page.raw.keyboard.press('ArrowLeft');
			at = await over(page);
			expect([round(at.left), round(at.right)]).toEqual([124, 156]);
			await page.raw.keyboard.press('ArrowDown');
			at = await over(page);
			expect([round(at.top), round(at.bottom)]).toEqual([0, 0]);
			await page.raw.focus(zoomIn);
			await page.raw.keyboard.press('Enter');
			await page.settled();
			expect(round((await page.rect('.t-crop-img')).height / 280)).toBe(1.5);
		} finally {
			await page.close();
		}
	});

	it('changes size with a transition from a button, with none from a drag and none with reduced motion', async () => {
		const page = await open('square');
		try {
			expect((await page.style('.t-crop-img', ['transitionDuration'])).transitionDuration).toBe('0s');
			await page.raw.click(zoomIn);
			expect((await page.style('.t-crop-img', ['transitionProperty', 'transitionDuration']))).toEqual({ transitionProperty: 'transform', transitionDuration: '0.2s' });
			await page.settled();
			await hold(page, 10, 0);
			expect((await page.style('.t-crop-img', ['transitionDuration'])).transitionDuration).toBe('0s');
			await page.raw.mouse.up();
		} finally {
			await page.close();
		}
		const calm = await open('square', { reducedMotion: true });
		try {
			await calm.raw.click(zoomIn);
			expect((await calm.style('.t-crop-img', ['transitionDuration'])).transitionDuration).toBe('0s');
			expect(round((await calm.rect('.t-crop-img')).width / 280)).toBe(1.5);
		} finally {
			await calm.close();
		}
	});

	it('gives a square file with what is inside the circle: the middle of a wide image, then the part it was moved to', async () => {
		const page = await open('wide');
		try {
			let out = await read(page);
			expect([out.width, out.height]).toEqual([200, 200]);
			expect(near(out.colors, [RED, GREEN, BLUE, YELLOW])).toEqual(ALL);
			await drag(page, 400, 0);
			out = await read(page);
			expect([out.width, out.height]).toEqual([200, 200]);
			expect(near(out.colors, [RED, RED, BLUE, BLUE])).toEqual(ALL);
			await drag(page, -900, 0);
			expect(near((await read(page)).colors, [GREEN, GREEN, YELLOW, YELLOW])).toEqual(ALL);
		} finally {
			await page.close();
		}
	});

	it('gives only what is seen when the image is larger: one quarter of it at twice the size or more', async () => {
		const page = await open('square');
		try {
			await tap(page, zoomIn);
			await tap(page, zoomIn);
			await drag(page, 500, 500);
			const out = await read(page);
			expect(out.width).toBe(out.height);
			expect(out.width).toBe(89);
			expect(near(out.colors, [RED, RED, RED, RED])).toEqual(ALL);
		} finally {
			await page.close();
		}
	});

	it('gives a JPEG when nothing in the circle is transparent, whatever the image was, and a PNG when something is, so that it stays so', async () => {
		for (const type of ['image/svg+xml', 'image/jpeg']) {
			const page = await open('wide', { type });
			try {
				const out = await read(page);
				expect([out.name, out.type, out.width, out.height], type).toEqual(['foto.jpg', 'image/jpeg', 200, 200]);
				expect(near(out.colors, [RED, GREEN, BLUE, YELLOW]), type).toEqual(ALL);
			} finally {
				await page.close();
			}
		}
		const page = await open('wide', { clear: true });
		try {
			let out = await read(page);
			expect([out.name, out.type]).toEqual(['foto.png', 'image/png']);
			expect(out.colors).toEqual(['clear', GREEN, BLUE, YELLOW]);
			// Moved to the part with nothing transparent, it weighs less as a JPEG
			await drag(page, -900, 0);
			out = await read(page);
			expect([out.name, out.type]).toEqual(['foto.jpg', 'image/jpeg']);
		} finally {
			await page.close();
		}
	});

	it('keeps the image in its place, with no gap, when the frame changes size', async () => {
		const page = await open('wide');
		try {
			await drag(page, 400, 0);
			let at = await over(page);
			expect([round(at.left), round(at.right)]).toEqual([0, 280]);
			await page.raw.evaluate(() => ((document.querySelector('#stage') as HTMLElement).style.width = '280px'));
			await page.raw.waitForFunction(() => document.querySelector('.t-crop-ring')!.getBoundingClientRect().width === 200);
			const sides = async () => {
				at = await over(page);
				return [round(at.left), round(at.right), round(at.top), round(at.bottom)];
			};
			await expect.poll(sides).toEqual([0, 200, 0, 0]);
			await page.quiet();
			expect(await sides()).toEqual([0, 200, 0, 0]);
			expect(near((await read(page)).colors, [RED, RED, BLUE, BLUE])).toEqual(ALL);
		} finally {
			await page.close();
		}
	});

	it('makes the file lighter to fit the bytes it is given: less quality first, then a smaller side, and at its smallest gives what there is', async () => {
		const page = await open('wide');
		try {
			const whole = await read(page);
			const lighter = await read(page, whole.bytes - 1);
			expect(lighter.bytes).toBeLessThan(whole.bytes);
			expect([lighter.type, lighter.width === lighter.height]).toEqual(['image/jpeg', true]);
			expect(near(lighter.colors, [RED, GREEN, BLUE, YELLOW])).toEqual(ALL);
			const least = await read(page, 1);
			expect(least.width).toBeLessThanOrEqual(64);
			expect(least.width).toBe(least.height);
			expect(least.bytes).toBeGreaterThan(1);
		} finally {
			await page.close();
		}
	});
});
