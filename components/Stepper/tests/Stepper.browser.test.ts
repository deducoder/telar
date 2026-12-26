import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The color of the edge drawn inside a control, and the one a token gives. */
const edge = async (page: FixturePage, selector: string) => (await page.style(selector, ['boxShadow'])).boxShadow.match(/^rgba?\([^)]*\)/)?.[0];
const colorOf = (page: FixturePage, token: string) =>
	page.raw.evaluate((name) => {
		const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		probe.style.color = `var(${name})`;
		const { color } = getComputedStyle(probe);
		probe.remove();
		return color;
	}, token);

describe('small Stepper from 0 in a line', () => {
	it('sits at the right of the line with less disabled at 0, in light and dark', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('ExtraFixture', { theme });
			try {
				const line = await page.rect('.t-line');
				const stepper = await page.rect('.t-stepper');
				expect(stepper.right, theme).toBeGreaterThan(line.right - 12);
				expect(await page.raw.locator('.t-stepper button').first().isDisabled(), theme).toBe(true);
				expect(await page.raw.locator('.t-stepper button').last().isDisabled(), theme).toBe(false);
			} finally {
				await page.close();
			}
		}
	});

	it('counts up to the max, turns off more there and goes back to 0 without removing the line', async () => {
		const page = await openFixture('ExtraFixture', { touch: true });
		try {
			const [less, more] = [page.raw.locator('.t-stepper button').first(), page.raw.locator('.t-stepper button').last()];
			await more.tap();
			await more.tap();
			expect(await page.raw.locator('#value').textContent()).toBe('2');
			expect(await more.isDisabled()).toBe(true);
			expect(await page.raw.locator('.t-vh[aria-live="polite"]').textContent()).toBe('Max 2');
			await less.tap();
			await less.tap();
			expect(await page.raw.locator('#value').textContent()).toBe('0');
			expect(await less.isDisabled()).toBe(true);
			expect(await page.raw.locator('.t-line').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('a field Stepper with a name in a form', () => {
	it('sends the number that was typed when Enter submits the form', async () => {
		const page = await openFixture('StepperFormFixture');
		try {
			const input = page.raw.locator('.t-stepper input[type="text"]');
			await input.fill('7');
			await input.press('Enter');
			await page.raw.waitForFunction(() => document.querySelector('#times')!.textContent === '1');
			expect(await page.raw.locator('#sent').textContent()).toBe('7');
			expect(await input.inputValue()).toBe('7');
		} finally {
			await page.close();
		}
	});

	it('does not send the form when Enter is pressed on a number out of its range, and marks the field', async () => {
		const page = await openFixture('StepperFormFixture');
		try {
			const input = page.raw.locator('.t-stepper input[type="text"]');
			await input.fill('40');
			await input.press('Enter');
			await page.raw.waitForSelector('.t-stepper.is-error');
			expect(await page.raw.locator('#times').textContent()).toBe('0');
			expect(await input.getAttribute('aria-invalid')).toBe('true');
		} finally {
			await page.close();
		}
	});
});

describe('a Stepper with its name', () => {
	it('sits under its name from the left, as wide as itself, with its answer below, and its edge takes the tone of the answer', async () => {
		const page = await openFixture('StepperFieldFixture');
		try {
			for (const [id, tone] of [['#ok', '--success'], ['#wrong', '--danger']] as const) {
				const [name, control, foot, field] = await Promise.all(['.t-label', '.t-stepper', '.t-field-foot', '.t-field'].map((one) => page.rect(`${id} ${one}`)));
				expect(control.top, id).toBeGreaterThanOrEqual(name.bottom);
				expect(foot.top, id).toBeGreaterThanOrEqual(control.bottom);
				expect(control.left, id).toBe(field.left);
				expect(control.right, id).toBeLessThan(field.right);
				expect(await edge(page, `${id} .t-stepper`), id).toBe(await colorOf(page, tone));
			}
			expect(await edge(page, '#field .t-stepper')).toBe(await colorOf(page, '--success'));
		} finally {
			await page.close();
		}
	});
});

describe('a Stepper of a product that passes nothing new', () => {
	it('takes the width of the field that the product writes around it', async () => {
		const page = await openFixture('StepperFieldFixture');
		try {
			expect((await page.rect('#mine .t-stepper')).width).toBe((await page.rect('#mine')).width);
			expect((await page.rect('#ok .t-stepper')).width).toBeLessThan((await page.rect('#ok')).width);
		} finally {
			await page.close();
		}
	});

	it('draws its field without a name too, with its range 8 under it', async () => {
		const page = await openFixture('StepperFieldFixture');
		try {
			expect(await page.raw.locator('#unnamed > .t-field > label.t-label + .t-stepper--field').count()).toBe(1);
			expect((await page.rect('#unnamed .t-help')).top - (await page.rect('#unnamed .t-stepper')).bottom).toBe(8);
		} finally {
			await page.close();
		}
	});
});
