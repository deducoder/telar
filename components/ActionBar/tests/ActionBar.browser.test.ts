import { afterAll, describe, expect, it } from 'vitest';
import { BAR, acts, bar, focused, give, heard, pick, using } from '../../../tests/browser/action-bar';
import { closeHarness } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The next control the keyboard reaches. WebKit skips links with Tab alone. */
const next = (page: Parameters<typeof pick>[0]) => page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');

describe('ActionBar with what is chosen', () => {
	it('comes to the foot of the window with the first one and goes when nothing is left', () =>
		using({}, async (page) => {
			expect(await bar(page).count()).toBe(0);
			await pick(page, 2);
			await page.settled();
			const { bottom, height } = await page.rect(BAR);
			expect([bottom, height]).toEqual([844 - 24, 64]);
			expect((await page.style('.t-chosenbar', ['opacity', 'visibility']))).toEqual({ opacity: '1', visibility: 'visible' });
			await pick(page, 3);
			await pick(page, 2);
			await page.settled();
			expect(await bar(page).count()).toBe(1);
			await pick(page, 3);
			await page.settled();
			expect((await page.style('.t-chosenbar', ['opacity', 'visibility']))).toEqual({ opacity: '0', visibility: 'hidden' });
			expect(await bar(page).count()).toBe(0);
		}));

	it('is out of reach of the keyboard and of a finger while it is closed', () =>
		using({ props: { lines: '2' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 2' }).focus();
			await next(page);
			expect(await page.raw.evaluate(() => !!document.activeElement?.closest('.t-chosenbar'))).toBe(false);
			expect(await page.raw.evaluate(() => document.elementFromPoint(195, 790)?.closest('.t-chosenbar') ?? null)).toBe(null);
		}));

	it('comes 8 px from under its place as it appears', () =>
		using({}, async (page) => {
			// Only once the page is still: as it loads, WebKit moves the closed bar, which nobody sees, to the place its styles give it
			await page.settled();
			await page.raw.evaluate(() =>
				addEventListener('transitionrun', ({ target, propertyName }) => {
					if (propertyName !== 'translate' || !(target as Element).matches('.t-chosenbar-body')) return;
					const slide = (target as Element).getAnimations().find((one) => (one as CSSTransition).transitionProperty === 'translate')!;
					slide.pause();
					(window as any).__held = slide;
				})
			);
			await pick(page, 1);
			await page.raw.waitForFunction(() => (window as any).__held !== undefined);
			// Each moment is set and measured in one go
			const at = (part: number) =>
				page.raw.evaluate((part) => {
					const slide = (window as any).__held;
					slide.currentTime = slide.effect.getComputedTiming().duration * part;
					return document.querySelector('.t-chosenbar-body')!.getBoundingClientRect().bottom;
				}, part);
			expect(await at(0)).toBeCloseTo(828, 0);
			expect(await at(1)).toBeCloseTo(820, 0);
		}));

	it('neither comes nor goes with a movement for a person who asked for less', () =>
		using({ reducedMotion: true }, async (page) => {
			const moves = () => page.raw.evaluate(() => [document.querySelector('.t-chosenbar')!.getAnimations({ subtree: true }).length, getComputedStyle(document.querySelector('.t-chosenbar-body')!).translate]);
			await pick(page, 1);
			expect(await moves()).toEqual([0, 'none']);
			expect((await page.rect(BAR)).bottom).toBe(820);
			await pick(page, 1);
			expect(await moves()).toEqual([0, 'none']);
		}));
});

describe('the actions of ActionBar', () => {
	it.each([['Exportar'], ['Exportar,Eliminar'], ['Exportar,Archivar,Eliminar']])('are all in view with their icon and their name, as wide as each other: %s', (names) =>
		using({ props: { names, chosen: '1' } }, async (page) => {
			const drawn = await acts(page);
			expect(drawn.map(({ name }) => name)).toEqual(names.split(','));
			for (const one of drawn) expect(one).toMatchObject({ whole: true, icon: true, height: 54 });
			for (const one of drawn) expect(one.width).toBeCloseTo(drawn[0].width, 1);
			for (const name of names.split(',')) expect(await bar(page).getByRole('button', { name }).count()).toBe(1);
		}));

	it('keep long names whole on a phone of 320, with the room each one needs', () =>
		using({ width: 320, props: { names: 'Descargar todo,Mover,Eliminar', chosen: '1' } }, async (page) => {
			const drawn = await acts(page);
			expect(drawn.every(({ whole }) => whole)).toBe(true);
			expect(drawn[0].width).toBeGreaterThan(drawn[1].width);
		}));

	it('do what the product says, and one that does not apply is off, does nothing and moves no other', () =>
		using({ props: { names: 'Exportar,Archivar,Eliminar', chosen: '1' } }, async (page) => {
			const places = (await acts(page)).map(({ left, width }) => [left, width]);
			await bar(page).getByRole('button', { name: 'Archivar' }).click();
			expect(await heard(page)).toBe('Archivar');
			await using({ props: { names: 'Exportar,!Archivar,Eliminar', chosen: '1' } }, async (other) => {
				expect((await acts(other)).map(({ left, width }) => [left, width])).toEqual(places);
				const off = bar(other).getByRole('button', { name: 'Archivar' });
				expect(await off.isDisabled()).toBe(true);
				expect(await off.evaluate((one) => getComputedStyle(one).opacity)).toBe('0.4');
				await off.click({ force: true });
				expect(await heard(other)).toBe('');
			});
		}));
});

describe('the size of ActionBar', () => {
	it.each([
		[320, 288],
		[390, 358],
		[1280, 432]
	])('in a window of %i is %i wide, in its middle', (width, wide) =>
		using({ width, props: { chosen: '1' } }, async (page) => {
			const { left, right } = await page.rect(BAR);
			const window = await page.evaluate(() => document.documentElement.clientWidth);
			expect([right - left, left + right]).toEqual([wide, window]);
		}));

	it('lets the page be touched at its sides', () =>
		using({ width: 1280, props: { chosen: '1' } }, async (page) => {
			expect(await page.raw.evaluate(() => !!document.elementFromPoint(100, 790)?.closest('.t-chosenbar'))).toBe(false);
		}));
});

describe('ActionBar with a keyboard and a screen reader', () => {
	it('has its name, leaves the focus where it is as it comes, and is reached after the list', () =>
		using({ props: { lines: '2' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 2' }).focus();
			await page.raw.keyboard.press('Space');
			await page.settled();
			expect(await bar(page).count()).toBe(1);
			expect(await focused(page)).toBe('Elemento 2');
			await next(page);
			expect(await focused(page)).toBe('Exportar');
		}));

	it('gives the focus back to where it was when an action leaves nothing chosen', () =>
		using({ props: { names: 'Quitar,Eliminar' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 29' }).focus();
			await page.raw.keyboard.press('Space');
			await page.settled();
			await bar(page).getByRole('button', { name: 'Quitar' }).focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Elemento 29');
		}));

	it.each([
		['the one that follows', 29, 'Elemento 30'],
		['the one before, at the end of the list', 30, 'Elemento 29']
	])('gives it to %s when the action took that one away', (_, row, heir) =>
		using({ props: { names: 'Quitar,Eliminar' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: `Elemento ${row}` }).focus();
			await page.raw.keyboard.press('Space');
			await page.settled();
			await bar(page).getByRole('button', { name: 'Eliminar' }).focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe(heir);
		}));

	it('gives it to the end of the list when a person started in the bar', () =>
		using({ props: { names: 'Quitar,Eliminar', chosen: '2' } }, async (page) => {
			await bar(page).getByRole('button', { name: 'Quitar' }).focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Elemento 30');
		}));

	it('gives the focus back too when the action that had it was off, or gone, before the bar went', async () => {
		for (const names of ['Exportar,!Archivar', 'Exportar'])
			await using({ props: { names: 'Exportar,Archivar', chosen: '1' } }, async (page) => {
				await page.raw.getByRole('checkbox', { name: 'Elemento 1', exact: true }).focus();
				await bar(page).getByRole('button', { name: 'Archivar' }).focus();
				await give(page, { names });
				// The browser takes the focus off it some frames later
				await expect.poll(() => page.raw.evaluate(() => document.activeElement!.tagName)).toBe('BODY');
				await give(page, { picked: [] });
				expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label')), names).toBe('Elemento 1');
			});
	});

	it('does not take the focus of a person who left the bar for the empty page', () =>
		using({ props: { names: 'Exportar', chosen: '1' } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 1', exact: true }).focus();
			await bar(page).getByRole('button', { name: 'Exportar' }).focus();
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			await give(page, { picked: [] });
			expect(await page.raw.evaluate(() => document.activeElement === document.body)).toBe(true);
		}));

	it('leaves the focus alone when it is not in the bar', () =>
		using({}, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 3', exact: true }).focus();
			await page.raw.keyboard.press('Space');
			await page.settled();
			await page.raw.keyboard.press('Space');
			await page.settled();
			expect(await focused(page)).toBe('Elemento 3');
		}));
});
