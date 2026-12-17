import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

/** How visible the photo, the name and the price of a line are once the opacity of every parent inside the line is counted, and what else it carries. */
const read = (id: string) => {
	const line = document.getElementById(id)!;
	const seen = (element: Element) => {
		let value = 1;
		for (let node: Element | null = element; node && node !== line.parentElement; node = node.parentElement) value *= parseFloat(getComputedStyle(node).opacity);
		return value;
	};
	return {
		photo: seen(line.querySelector('.t-img')!),
		name: seen(line.querySelector('.t-li-t > span')!),
		price: seen(line.querySelector('.t-li-p')!),
		stepper: seen(line.querySelector('.t-stepper')!),
		count: line.querySelector('.t-stepper output')!.textContent,
		disabled: [...line.querySelectorAll('.t-stepper button')].map((button) => (button as HTMLButtonElement).disabled),
		tags: line.querySelectorAll('.t-badge').length,
		signs: [...line.querySelectorAll('.t-stepper button')].map((button) => getComputedStyle(button).color),
		height: line.getBoundingClientRect().height
	};
};

for (const theme of behaviorThemes) {
	describe(`a line item that ran out (${theme})`, () => {
		it('shows its photo, its name, its price and its stepper with the quantity it had at half, with no tag', async () => {
			const page = await openFixture('LineOffFixture', { ...phone, theme });
			try {
				for (const id of ['off', 'off-detail']) {
					const line = await page.raw.evaluate(read, id);
					expect([line.photo, line.name, line.price, line.stepper], id).toEqual([0.5, 0.5, 0.5, 0.5]);
					expect([line.count, line.disabled, line.tags], id).toEqual(['2', [true, true], 0]);
				}
				const on = await page.raw.evaluate(read, 'on');
				expect([on.photo, on.name, on.price, on.stepper]).toEqual([1, 1, 1, 1]);
				// Its − and + are only at half, like the rest of the line, never faded twice
				expect((await page.raw.evaluate(read, 'off')).signs).toEqual(on.signs);
			} finally {
				await page.close();
			}
		});

		it('takes its stepper out of the keyboard order, so its quantity stays as it was', async () => {
			const page = await openFixture('LineOffFixture', { ...phone, theme });
			try {
				const reached: string[] = [];
				for (let i = 0; i < 6; i++) {
					await page.raw.keyboard.press('Tab');
					reached.push(await page.raw.evaluate(() => document.activeElement?.closest('.t-li')?.id ?? ''));
				}
				expect(reached.filter((id) => id.startsWith('off'))).toEqual([]);
				expect(reached).toContain('on');
			} finally {
				await page.close();
			}
		});
	});

	describe(`a line item that ran out beside one with its stepper (${theme})`, () => {
		it('is exactly as tall, with its detail or without it', async () => {
			const page = await openFixture('LineOffFixture', { ...phone, theme });
			try {
				for (const [off, on] of [['off', 'on'], ['off-detail', 'on-detail']]) {
					const [a, b] = [await page.raw.evaluate(read, off), await page.raw.evaluate(read, on)];
					expect(Math.abs(a.height - b.height), off).toBeLessThanOrEqual(0.5);
				}
			} finally {
				await page.close();
			}
		});
	});
}
