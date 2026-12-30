import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 1400 } as const;

/** The lines of a place and its buttons, as they are drawn. */
const read = (id: string) => {
	const place = document.getElementById(id)!;
	const box = place.getBoundingClientRect();
	const lines = [...place.querySelectorAll('.t-place-text > *')].map((line) => {
		const style = getComputedStyle(line);
		const rect = line.getBoundingClientRect();
		return { text: line.textContent, size: `${style.fontSize}/${style.lineHeight}`, color: style.color, top: rect.top, bottom: rect.bottom, links: line.querySelectorAll('a').length };
	});
	const buttons = [...place.querySelectorAll('.t-decide > .t-btn')].map((button) => {
		const rect = button.getBoundingClientRect();
		return { width: Math.round(rect.width), height: rect.height, left: Math.round(rect.left - box.left), top: rect.top, paint: getComputedStyle(button).backgroundColor, icon: button.querySelector('.t-ico')!.getBoundingClientRect().width };
	});
	const muted = getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--text-muted').trim();
	return { width: Math.round(box.width), bottom: box.bottom, lines, buttons, decide: !!place.querySelector('.t-decide'), muted, linksInText: place.querySelectorAll('.t-place-text a').length };
};

for (const theme of behaviorThemes) {
	describe(`the place (${theme})`, () => {
		it('reads its address, reference and number small, as information and with no links', async () => {
			const page = await openFixture('PlaceFixture', { ...phone, theme });
			try {
				const place = await page.raw.evaluate(read, 'full');
				expect(place.lines.map((line) => line.size)).toEqual(['15px/22px', '13px/18px', '13px/18px']);
				expect(place.lines[1].color).toBe(place.lines[2].color);
				expect(place.lines[1].color).not.toBe(place.lines[0].color);
				expect(place.linksInText).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('puts Call and See location under it as two tertiary buttons of the same width and 40 high, whose hover and press fill their column', async () => {
			const page = await openFixture('PlaceFixture', { ...phone, theme });
			try {
				const place = await page.raw.evaluate(read, 'full');
				expect(place.buttons).toHaveLength(2);
				const [one, two] = place.buttons;
				expect([one.height, two.height]).toEqual([40, 40]);
				expect(one.width).toBe(two.width);
				expect(one.left).toBe(0);
				expect(two.left + two.width).toBe(place.width);
				expect([one.icon, two.icon]).toEqual([20, 20]);
				expect(Math.round(one.top - place.lines[2].bottom)).toBe(12);
				for (const id of ['hover', 'pressed']) {
					const state = await page.raw.evaluate(read, id);
					expect(state.buttons[0].paint).not.toBe('rgba(0, 0, 0, 0)');
					// A pressed button shrinks whole
					expect(state.buttons[0].width).toBe(Math.round(state.buttons[1].width * (id === 'pressed' ? 0.97 : 1)));
				}
			} finally {
				await page.close();
			}
		});

		it('gives the one button left the full width when there is no phone or no location', async () => {
			const page = await openFixture('PlaceFixture', { ...phone, theme });
			try {
				for (const id of ['locates', 'calls']) {
					const place = await page.raw.evaluate(read, id);
					expect(place.buttons).toHaveLength(1);
					expect(place.buttons[0]).toMatchObject({ left: 0, width: place.width, height: 40 });
				}
			} finally {
				await page.close();
			}
		});

		it('draws no line for a missing reference: the address and the number go up', async () => {
			const page = await openFixture('PlaceFixture', { ...phone, theme });
			try {
				const place = await page.raw.evaluate(read, 'no-reference');
				expect(place.lines.map((line) => line.text)).toEqual(['Calle Uno 210, Centro', '555 123 4567']);
				expect(place.lines[1].top).toBe(place.lines[0].bottom);
				expect(Math.round(place.buttons[0].top - place.lines[1].bottom)).toBe(12);
			} finally {
				await page.close();
			}
		});

		it('has no buttons and ends at its information when there is neither phone nor location', async () => {
			const page = await openFixture('PlaceFixture', { ...phone, theme });
			try {
				const place = await page.raw.evaluate(read, 'bare');
				expect([place.decide, place.buttons.length]).toEqual([false, 0]);
				expect(place.bottom).toBe(place.lines[2].bottom);
			} finally {
				await page.close();
			}
		});
	});
}
