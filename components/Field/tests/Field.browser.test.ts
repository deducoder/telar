import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('Field in a real browser', () => {
	it('leaves 12 between its prefix or its unit and what is typed, whatever they measure', async () => {
		const page = await openFixture('FieldFixture');
		try {
			for (const [id, piece, side] of [['#phone', '.pre', 'paddingLeft'], ['#transfer', '.suf', 'paddingRight']] as const) {
				const wide = Math.ceil((await page.rect(`${id} ${piece}`)).width);
				expect(wide, id).toBeGreaterThan(16);
				expect(Math.abs(parseFloat((await page.style(`${id} .t-input`, [side]))[side]) - (16 + wide + 12)), id).toBeLessThanOrEqual(1);
			}
			expect((await page.style('#transfer .t-input', ['paddingLeft'])).paddingLeft).toBe('44px');
		} finally {
			await page.close();
		}
	});

	it('ends in one button of 44 inside the field', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const button = await page.rect('#code .t-fieldbtn');
			const field = await page.rect('#code .t-input');
			expect([button.width, button.height, field.right - button.right, button.top - field.top]).toEqual([44, 44, 4, 4]);
			await page.raw.click('#code .t-fieldbtn');
			expect(await page.raw.inputValue('#code input')).toBe('MURAL-28');
		} finally {
			await page.close();
		}
	});

	it('takes no letters from the keys nor from a paste, and does not change with the wheel', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const field = page.raw.locator('#people input');
			const value = () => page.raw.textContent('#value');
			await field.click();
			await page.raw.keyboard.press('End');
			await page.raw.keyboard.type('e3x-');
			expect(await field.inputValue()).toBe('123');
			await page.raw.mouse.wheel(0, 200);
			await page.raw.keyboard.press('ArrowUp');
			expect(await value()).toBe('123');
			// The cursor stays where it was when a letter is refused in the middle
			await page.raw.keyboard.press('Home');
			await page.raw.keyboard.press('ArrowRight');
			await page.raw.keyboard.type('a9');
			expect(await field.inputValue()).toBe('1923');
			expect(await value()).toBe('1923');
		} finally {
			await page.close();
		}
	});

	/** What moves in a part of the page, by property and time; an icon that keeps turning does not count. */
	const moving = (page: FixturePage, selector: string) =>
		page.raw.evaluate(
			(one) =>
				document
					.getAnimations()
					.filter((animation) => (animation.effect as KeyframeEffect).target?.closest(one))
					.map((animation) => `${(animation as CSSTransition).transitionProperty} ${animation.effect!.getTiming().duration}`)
					.sort(),
			selector
		);

	it('brings clear and the eye in and out with a fade and a short scale, and changes the error at once', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const button = () => page.style('#search .t-fieldbtn', ['opacity', 'visibility']);
			expect(await button()).toEqual({ opacity: '0', visibility: 'hidden' });
			await page.raw.click('#search input');
			await page.raw.keyboard.type('m');
			expect(await moving(page, '#search .t-fieldbtn')).toEqual(['opacity 200', 'scale 200']);
			await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#search .t-fieldbtn')!).opacity === '1');
			await page.raw.click('#search .t-fieldbtn');
			expect(await moving(page, '#search .t-fieldbtn')).toEqual(['opacity 150', 'scale 150', 'visibility 0']);
			expect(await page.raw.evaluate(() => document.activeElement === document.querySelector('#search input'))).toBe(true);

			await page.raw.click('#password .t-fieldbtn');
			expect((await moving(page, '#password .t-swap')).filter((one) => one.startsWith('scale'))).toEqual(['scale 150', 'scale 200']);

			await page.raw.click('#fail');
			expect(await page.raw.textContent('#password [role="status"]')).toContain('Mínimo 8 caracteres.');
			expect(await moving(page, '#password .t-field-foot')).toEqual([]);
			expect((await page.style('#password .t-help--error', ['opacity', 'transitionDuration', 'animationName']))).toEqual({ opacity: '1', transitionDuration: '0s', animationName: 'none' });
		} finally {
			await page.close();
		}
	});

	it('keeps 12,50 unread when it is deleted and brought back with undo', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const field = page.raw.locator('#people input');
			await field.click();
			await page.raw.keyboard.press('ControlOrMeta+a');
			await page.raw.keyboard.press('Delete');
			await page.raw.keyboard.type('12,50');
			expect(await page.raw.textContent('#value')).toBe('null');
			await page.raw.keyboard.press('ControlOrMeta+a');
			await page.raw.keyboard.press('Delete');
			await page.raw.keyboard.press('ControlOrMeta+z');
			await page.raw.waitForFunction(() => document.querySelector<HTMLInputElement>('#people input')!.value !== '');
			expect(await field.inputValue()).toBe('12,50');
			expect(await page.raw.textContent('#value')).toBe('null');
			await field.blur();
			expect(await field.inputValue()).toBe('12,50');
			expect(await field.getAttribute('aria-invalid')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('says no error while a password that is being written is looked at', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const says = () => page.raw.locator('#half .t-help--error').count();
			await page.raw.click('#half input');
			await page.raw.keyboard.type('mu');
			await page.raw.click('#half .t-fieldbtn');
			expect(await page.raw.getAttribute('#half input', 'type')).toBe('text');
			expect(await says()).toBe(0);
			await page.raw.click('#search input');
			expect(await says()).toBe(1);
		} finally {
			await page.close();
		}
	});
});
