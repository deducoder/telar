import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';
import { playing, type Playing } from '../../../tests/browser/motion';

afterAll(closeHarness);

const sizes = [
	{ name: 'a phone', width: 390, height: 844, touch: true, top: 12 },
	{ name: 'a desktop', width: 1440, height: 900, touch: false, top: 96 }
] as const;

async function opened(page: FixturePage) {
	await page.raw.locator('#opener').click();
	const palette = page.raw.locator('[role="dialog"][aria-label="Buscar"]');
	await palette.waitFor();
	// The entrance has ended: what is measured is where the palette rests
	await page.raw.waitForFunction(() => {
		const style = getComputedStyle(document.querySelector('.t-palette')!);
		return style.translate === 'none' && style.opacity === '1' && document.getAnimations().every((one) => one.playState !== 'running');
	}, undefined, { polling: 100 });
	return palette;
}

describe('the current option of CommandPalette', () => {
	it.each(['light', 'dark'])('is marked with the gray of what is pointed at, never in blue, and its text reads as in the rest (%s)', async (theme) => {
		const page = await openFixture('CommandPaletteFixture', { theme });
		try {
			await opened(page);
			await page.raw.locator('.t-palette input').fill('resultado');
			await page.raw.keyboard.press('ArrowDown');
			const [current, other] = [page.raw.locator('.t-palette-item[aria-selected="true"]'), page.raw.locator('.t-palette-item[aria-selected="false"]:not(.is-best)').nth(1)];
			const look = (item: typeof current) =>
				item.evaluate((one) => ({ text: getComputedStyle(one).color, marks: [...one.querySelectorAll('mark,small,.t-palette-tile')].map((each) => [getComputedStyle(each).color, getComputedStyle(each).backgroundColor, getComputedStyle(each).textDecorationLine]) }));
			const ground = () => current.evaluate((one) => getComputedStyle(one).backgroundColor);
			const written = (amount: number) =>
				page.raw.evaluate((amount) => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.backgroundColor = `color-mix(in srgb,var(--text) ${amount}%,transparent)`;
					const { backgroundColor } = getComputedStyle(probe);
					probe.remove();
					return backgroundColor;
				}, amount);
			expect(await current.count()).toBe(1);
			expect(await ground()).toBe(await written(6));
			expect((await look(current)).marks.length).toBeGreaterThan(0);
			expect(await look(current)).toEqual(await look(other));
			await current.hover();
			await page.raw.mouse.down();
			expect(await ground()).toBe(await written(12));
			await page.raw.mouse.up();
		} finally {
			await page.close();
		}
	});

	it('is the only one marked when the arrows leave the one under the pointer', async () => {
		const page = await openFixture('CommandPaletteFixture', { theme: 'light' });
		try {
			await opened(page);
			await page.raw.locator('.t-palette input').fill('resultado');
			await page.raw.locator('.t-palette-item').nth(1).hover();
			expect(await page.raw.locator('.t-palette-item').nth(1).getAttribute('aria-selected')).toBe('true');
			await page.raw.keyboard.press('ArrowDown');
			await page.settled();
			const marked = await page.raw.locator('.t-palette-item').evaluateAll((all) => all.map((one, i) => (getComputedStyle(one).backgroundColor === 'rgba(0, 0, 0, 0)' ? -1 : i)).filter((i) => i >= 0));
			expect(marked).toEqual([2]);
		} finally {
			await page.close();
		}
	});
});

describe.each(sizes)('CommandPalette on $name', (size) => {
	it('floats at the top over the dimmed page, ready to type', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			const palette = await opened(page);
			const box = await page.rect('.t-palette');
			expect(box.top).toBe(size.top);
			expect(box.width).toBe(Math.min(size.width - 20, 560));
			expect(Math.abs(box.left - (size.width - box.right))).toBeLessThanOrEqual(1);
			expect(box.height).toBeLessThan(size.height / 2);
			expect(await page.rect('.t-veil')).toMatchObject({ top: 0, left: 0, width: size.width, height: size.height });
			expect(await palette.locator('input').evaluate((el) => el === document.activeElement)).toBe(true);
			expect(await palette.locator('input').getAttribute('placeholder')).toBe('Buscar o ejecutar');
		} finally {
			await page.close();
		}
	});

	it('draws the field and the results as two separate pieces, the results under the field', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			await opened(page);
			const field = await page.rect('.t-palette-field');
			const results = await page.rect('.t-palette-results');
			expect(results.top - field.bottom).toBe(10);
			for (const piece of ['.t-palette-field', '.t-palette-results']) {
				const style = await page.style(piece, ['backgroundColor', 'boxShadow', 'borderTopLeftRadius']);
				expect(style.backgroundColor, piece).not.toBe('rgba(0, 0, 0, 0)');
				expect(style.boxShadow, piece).not.toBe('none');
				expect(parseFloat(style.borderTopLeftRadius), piece).toBeGreaterThan(20);
			}
			// What holds them draws nothing of its own
			expect((await page.style('.t-palette', ['backgroundColor'])).backgroundColor).toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});

	it('keeps the results above the keyboard, sliding inside their card', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			const palette = await opened(page);
			await palette.locator('input').fill('resultado');
			await page.cutViewport({ height: 420 });
			await page.raw.waitForFunction(() => document.querySelector('.t-palette-results')!.getBoundingClientRect().bottom <= 420, undefined, { timeout: 3000 });
			expect(await page.raw.locator('.t-palette-list').evaluate((el) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY === 'auto')).toBe(true);
			expect((await page.rect('.t-palette-field')).height).toBe(56);
		} finally {
			await page.close();
		}
	});

	// Each way to close it is its own test, so a slow engine has the whole time of a test for each one and a failure names it
	const gone = (page: FixturePage) => page.raw.locator('.t-palette').waitFor({ state: 'detached' });

	it('closes with its button and gives the focus back', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			const palette = await opened(page);
			await palette.locator('button[aria-label="Cerrar"]').click();
			await gone(page);
			expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe('opener');
		} finally {
			await page.close();
		}
	});

	it('goes back down 8 the way it came while it fades, faster, in 150 ms', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			await opened(page);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('.t-palette button[aria-label="Cerrar"]').click()`))) as Playing[];
			const palette = all.filter((one) => one.layer.includes('t-palette'));
			expect(palette).toHaveLength(1);
			expect(palette[0].duration).toBe(150);
			expect(palette[0].frames.join(' ')).toContain('translateY(8px)');
			expect(palette[0].opacities.at(-1)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('closes with a touch outside', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			await opened(page);
			await page.raw.mouse.click(size.width / 2, size.height - 20);
			await gone(page);
		} finally {
			await page.close();
		}
	});

	it('closes with a touch between its pieces too', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			await opened(page);
			const field = await page.rect('.t-palette-field');
			await page.raw.mouse.click(size.width / 2, field.bottom + 5);
			await gone(page);
		} finally {
			await page.close();
		}
	});

	it('closes with Escape', async () => {
		const page = await openFixture('CommandPaletteFixture', size);
		try {
			await opened(page);
			await page.raw.keyboard.press('Escape');
			await gone(page);
		} finally {
			await page.close();
		}
	});
});

describe.each(sizes)('what comes after choosing in a CommandPalette on $name', (size) => {
	const flow = async () => {
		const page = await openFixture('CommandPaletteFlowFixture', { ...size, reducedMotion: true });
		await page.raw.locator('#opener').focus();
		await page.raw.keyboard.press('Control+k');
		await page.raw.locator('.t-palette input').waitFor();
		return page;
	};
	// Long enough for the exit of a layer and for the focus that is given back after it
	const settle = (page: FixturePage) => page.raw.waitForTimeout(600);

	it('gives the focus back to where it was when the layer an action opened is closed', async () => {
		const page = await flow();
		try {
			await page.raw.locator('.t-palette [role="option"]', { hasText: 'Nueva factura' }).click();
			await settle(page);
			expect(await page.raw.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Listo');
			await page.raw.keyboard.press('Escape');
			await settle(page);
			expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe('opener');
		} finally {
			await page.close();
		}
	});

	it('stays in the section of the page it went to, with the focus that was far above', async () => {
		const page = await flow();
		try {
			// With the keyboard, as a person who opened it with its keys chooses
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('Enter');
			await settle(page);
			const top = await page.raw.evaluate(() => document.getElementById('lejos')!.getBoundingClientRect().top);
			expect(Math.abs(top)).toBeLessThan(40);
		} finally {
			await page.close();
		}
	});

	it('shows the best result when something is written after sliding down the results', async () => {
		const page = await flow();
		try {
			// Every result matches both texts, so the list is as long after the second one
			await page.raw.locator('.t-palette input').fill('result');
			await page.raw.locator('.t-palette-list').evaluate((list) => (list.scrollTop = list.scrollHeight));
			expect(await page.raw.locator('.t-palette-list').evaluate((list) => list.scrollTop)).toBeGreaterThan(0);
			await page.raw.locator('.t-palette input').fill('resultado');
			await settle(page);
			expect(await page.raw.locator('.t-palette-list').evaluate((list) => list.scrollTop)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
