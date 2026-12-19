import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true } as const;

/** The drawer of a page read 600 down, opened with a tap on its menu button and with its slide over. */
async function opened(reducedMotion = false) {
	const page = await openFixture('DrawerFixture', { ...PHONE, theme: behaviorThemes[0], reducedMotion });
	await page.scrollTo(600);
	await page.raw.locator('button[aria-label="Menú"]').tap();
	await page.raw.waitForSelector('.t-drawer');
	await page.raw.waitForTimeout(700);
	return page;
}

/** How the page looks while it is aside: where it is, its corners, its shadow, and what shows at its top. */
function readPage() {
	const node = document.querySelector<HTMLElement>('.t-drawer-page')!;
	const style = getComputedStyle(node);
	const box = node.getBoundingClientRect();
	const bar = node.querySelector('.t-topbar')!.getBoundingClientRect();
	const first = [...node.querySelectorAll('p')].find((one) => one.getBoundingClientRect().bottom > bar.bottom)!;
	return {
		left: Math.round(box.left),
		top: Math.round(box.top),
		height: Math.round(box.height),
		// The corners are a clip of the page, and its shadow is the shade that goes with it
		radius: style.clipPath,
		shadow: getComputedStyle(document.querySelector('.t-drawer-shade')!).boxShadow,
		bar: Math.round(bar.top - box.top),
		first: first.textContent,
		inert: node.inert
	};
}

describe('a Drawer on a phone', () => {
	it('moves the whole page aside with its top bar, as it was read, and leaves 64 of it in view over what is behind', async () => {
		const page = await opened();
		try {
			const seen = await page.raw.evaluate(readPage);
			expect(seen.left).toBe(390 - 64);
			expect([seen.top, seen.height]).toEqual([0, 844]);
			expect(seen.bar).toBe(0);
			// The page shows where it was read: the paragraph under its bar is the one that was there before it opened
			expect(seen.first).not.toBe('Párrafo 1 de la página.');
			const list = await page.raw.locator('.t-drawer a').first().boundingBox();
			expect(list!.x).toBeLessThan(390 - 64);
		} finally {
			await page.close();
		}
	});

	it('gives the page the corners of a block and a shadow, with no veil over what is behind', async () => {
		const page = await opened();
		try {
			const seen = await page.raw.evaluate(readPage);
			expect(seen.radius).toBe('inset(0px round 28px)');
			expect(seen.shadow).not.toBe('none');
			// What is behind is painted with the other surface: it is the ground of the list, not a veil that darkens it
			const veil = await page.raw.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.background = 'var(--surface-alt)';
				document.querySelector('.telar')!.append(probe);
				const color = getComputedStyle(probe).backgroundColor;
				probe.remove();
				return [color, getComputedStyle(document.querySelector('.t-veil')!).backgroundColor];
			});
			expect(veil[1]).toBe(veil[0]);
		} finally {
			await page.close();
		}
	});

	it('leaves the page still and out of reach, and gives the focus to what is behind', async () => {
		const page = await opened();
		try {
			expect((await page.raw.evaluate(readPage)).inert).toBe(true);
			expect(await page.raw.evaluate(() => document.activeElement?.textContent)).toBe('Página 1');
			const before = await page.raw.evaluate(() => document.querySelector('.t-drawer-page')!.scrollTop);
			await page.raw.mouse.wheel(0, 400);
			await page.raw.waitForTimeout(300);
			expect(await page.raw.evaluate(() => document.querySelector('.t-drawer-page')!.scrollTop)).toBe(before);
		} finally {
			await page.close();
		}
	});

	it('slides the page in --motion-slide with --ease-out, and with less motion changes without sliding', async () => {
		const page = await opened();
		try {
			const [duration, curve, slide, ease] = await page.raw.evaluate(() => {
				const node = document.querySelector<HTMLElement>('.t-drawer-page')!;
				const style = getComputedStyle(node);
				const root = getComputedStyle(document.querySelector('.telar')!);
				// A list of the transition, split by its commas but not by those inside a curve
				const list = (value: string) => value.split(/,(?![^(]*\))/).map((one) => one.trim());
				const index = list(style.transitionProperty).indexOf('translate');
				return [list(style.transitionDuration)[index], list(style.transitionTimingFunction)[index], root.getPropertyValue('--motion-slide').trim(), root.getPropertyValue('--ease-out').trim()];
			});
			const ms = (value: string) => (value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000);
			expect(ms(duration)).toBe(ms(slide));
			// The same curve, written by the browser with its zeros and spaces
			const points = (value: string) => value.match(/-?[\d.]+/g)!.map(Number);
			expect(points(curve)).toEqual(points(ease));
		} finally {
			await page.close();
		}
		const calm = await opened(true);
		try {
			expect(await calm.raw.evaluate(() => getComputedStyle(document.querySelector('.t-drawer-page')!).transitionDuration)).toBe('0s');
			expect((await calm.raw.evaluate(readPage)).left).toBe(390 - 64);
		} finally {
			await calm.close();
		}
	});
});

describe('closing a Drawer', () => {
	/** Waits for the page to be back in the flow of the document, and reads where it is and who has the focus. */
	async function back(page: Awaited<ReturnType<typeof opened>>) {
		await page.raw.waitForFunction(() => document.querySelector('.t-drawer-page')!.className === 't-drawer-page' && !document.querySelector('.t-drawer'));
		await page.raw.waitForTimeout(100);
		return page.raw.evaluate(() => ({ scroll: Math.round(scrollY), focus: document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.className }));
	}

	for (const [how, act] of [
		['a tap on the edge of the page', (page: Awaited<ReturnType<typeof opened>>) => page.raw.touchscreen.tap(390 - 32, 400)],
		['the menu button again, from the keyboard through the edge', (page: Awaited<ReturnType<typeof opened>>) => page.raw.locator('button.t-drawer-edge').press('Enter')],
		['Escape', (page: Awaited<ReturnType<typeof opened>>) => page.raw.keyboard.press('Escape')]
	] as const) {
		it(`closes with ${how}, with the page where it was read and the focus back on the menu button`, async () => {
			const page = await opened();
			try {
				await act(page);
				expect(await back(page)).toEqual({ scroll: 600, focus: 'Menú' });
			} finally {
				await page.close();
			}
		});
	}

	it('closes when a page is chosen, and the focus does not go back to the menu button', async () => {
		const page = await opened();
		try {
			await page.raw.getByRole('link', { name: 'Página 3', exact: true }).tap();
			const seen = await back(page);
			expect(seen.focus).not.toBe('Menú');
		} finally {
			await page.close();
		}
	});

	it('does not open with a finger that slides in from the edge of the screen', async () => {
		const page = await openFixture('DrawerFixture', { ...PHONE, theme: behaviorThemes[0] });
		try {
			const finger = await page.finger();
			await finger.down({ x: 2, y: 400 });
			for (let x = 20; x <= 300; x += 40) await finger.move({ x, y: 400 });
			await finger.up();
			await page.raw.waitForTimeout(500);
			expect(await page.raw.evaluate(() => [document.querySelector('.t-drawer-page')!.className, !!document.querySelector('.t-drawer')])).toEqual(['t-drawer-page', false]);
		} finally {
			await page.close();
		}
	});
});

describe('a closed Drawer', () => {
	/** What would make Safari of an iPhone paint its bars with the page: a position of its own, a transform, a layer. */
	const bare = () => {
		const page = document.querySelector<HTMLElement>('.t-drawer-page')!;
		const style = getComputedStyle(page);
		return { position: style.position, transform: style.transform, translate: style.translate, zIndex: style.zIndex, shadow: style.boxShadow };
	};
	const plain = { position: 'static', transform: 'none', translate: 'none', zIndex: 'auto', shadow: 'none' };

	it('leaves the page as a page with no drawer, before it opens and once it has closed', async () => {
		const page = await openFixture('DrawerFixture', { ...PHONE, theme: behaviorThemes[0] });
		try {
			expect(await page.raw.evaluate(bare)).toEqual(plain);
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await page.raw.waitForTimeout(700);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction(() => !document.querySelector('.t-drawer') && document.querySelector('.t-drawer-page')!.className === 't-drawer-page');
			expect(await page.raw.evaluate(bare)).toEqual(plain);
		} finally {
			await page.close();
		}
	});
});

describe('a Drawer used in a hurry', () => {
	it('gives the page back, still scrolling, when it closes before the page has moved aside', async () => {
		const page = await openFixture('DrawerFixture', { ...PHONE, theme: behaviorThemes[0] });
		try {
			await page.scrollTo(600);
			await page.raw.evaluate(async () => {
				document.querySelector<HTMLButtonElement>('button[aria-label="Menú"]')!.click();
				await new Promise((done) => setTimeout(done, 0));
				document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
			});
			await page.raw.waitForTimeout(800);
			expect(await page.raw.evaluate(() => [document.querySelector('.t-drawer-page')!.className, Math.round(scrollY)])).toEqual(['t-drawer-page', 600]);
		} finally {
			await page.close();
		}
	});

	it('keeps the place it was read when it opens again while the page is coming back', async () => {
		const page = await opened();
		try {
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForTimeout(100);
			await page.raw.locator('button[aria-label="Menú"]').click();
			await page.raw.waitForTimeout(700);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction(() => !document.querySelector('.t-drawer') && document.querySelector('.t-drawer-page')!.className === 't-drawer-page');
			expect(await page.raw.evaluate(() => Math.round(scrollY))).toBe(600);
		} finally {
			await page.close();
		}
	});

	it('leaves the window at a place of the same page that a link of the drawer chooses', async () => {
		const page = await opened();
		try {
			await page.raw.getByRole('link', { name: 'Párrafo 30', exact: true }).tap();
			await page.raw.waitForFunction(() => !document.querySelector('.t-drawer') && document.querySelector('.t-drawer-page')!.className === 't-drawer-page');
			// The window may glide there: it is read once it stops
			await page.raw.waitForFunction(() => new Promise((done) => { const at = scrollY; setTimeout(() => done(scrollY === at), 200); }));
			const top = await page.raw.evaluate(() => document.getElementById('parrafo-30')!.getBoundingClientRect().top);
			expect(top).toBeGreaterThanOrEqual(0);
			expect(top).toBeLessThan(100);
		} finally {
			await page.close();
		}
	});
});
