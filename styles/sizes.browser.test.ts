import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

// The measures of the pieces that are not buttons, next to the ones of the buttons (button-size.browser.test.ts)
const phone = { width: 390, height: 844, touch: true } as const;
type Opened = Awaited<ReturnType<typeof openFixture>>;
const open = (part: string, options: Parameters<typeof openFixture>[1] = {}) => openFixture('SizesFixture', { ...phone, ...options, props: { part, ...options.props } });

describe('a loose stepper', () => {
	it('keeps its pill shape, as tall as its buttons', async () => {
		const page = await open('stepper');
		try {
			const pill = (await page.style('#loose', ['borderTopLeftRadius'])).borderTopLeftRadius;
			expect(parseFloat(pill)).toBeGreaterThanOrEqual(22);
			expect((await page.style('#small', ['borderTopLeftRadius'])).borderTopLeftRadius).toBe(pill);
			expect([(await page.rect('#loose')).height, (await page.rect('#small')).height]).toEqual([44, 32]);
		} finally {
			await page.close();
		}
	});
});

/** Whether a touch 1.5 px outside the top and the bottom edge of each element still lands on it, which is inside its 44. */
async function touched(page: Opened, selector: string): Promise<boolean[]> {
	await page.raw.locator(selector).scrollIntoViewIfNeeded();
	const box = await page.rect(selector);
	return page.raw.evaluate(
		([selector, x, above, below]) => [above, below].map((y) => document.elementFromPoint(x as number, y as number)?.closest('button, a, label') === document.querySelector(selector as string)),
		[selector, box.left + box.width / 2, box.top - 1.5, box.bottom + 1.5] as const
	);
}

describe('a pill', () => {
	it('is 40 with 16 at each side and takes a touch within 44', async () => {
		const page = await open('pills');
		try {
			expect((await page.rect('#pill')).height).toBe(40);
			expect(await page.style('#pill', ['paddingLeft', 'paddingRight'])).toEqual({ paddingLeft: '16px', paddingRight: '16px' });
			for (const id of ['#pill', '#scroll > :first-child']) expect(await touched(page, id), id).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});

	it('keeps the row that scrolls as tall as its pills to what is around it, with nothing to scroll up and down', async () => {
		const page = await open('pills');
		try {
			const row = await page.raw.locator('#scroll').evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
			expect(row.scroll).toBe(row.client);
			const [pill, first] = [await page.rect('#pill'), await page.rect('#scroll > :first-child')];
			// The 8 of the column that holds them, neither more nor less
			expect(first.top - pill.bottom).toBe(8);
		} finally {
			await page.close();
		}
	});

	for (const [id, name] of [['#toolbar', 'the pills of a toolbar'], ['#fixed', 'a fixed card'], ['#sidepanel', 'a side panel'], ['#sheet-top', 'the top of the body of a sheet']]) {
		it(`is still touched in 44 in ${name}, which hides what leaves it, with nothing left out of sight`, async () => {
			const page = await open('clips');
			try {
				expect(await touched(page, `${id} > .t-pill:first-child`)).toEqual([true, true]);
				// The box that hides or scrolls: the element of the id or the first one around it
				const box = await page.raw.locator(id).evaluate((el) => {
					let clips = el as HTMLElement;
					while (getComputedStyle(clips).overflowY === 'visible') clips = clips.parentElement!;
					return { scroll: clips.scrollHeight, client: clips.clientHeight };
				});
				expect(box.scroll).toBe(box.client);
			} finally {
				await page.close();
			}
		});
	}

	for (const [end, name] of [['wrap', 'a row of pills'], ['scroll', 'a row of pills that scrolls']]) {
		it(`does not make a sheet of a desktop scroll when its content ends in ${name}, and is still touched under its edge`, async () => {
			const page = await open('sheet-end', { width: 1280, height: 800, touch: false, props: { end } });
			try {
				const body = await page.raw.locator('#body').evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
				expect(body.scroll).toBe(body.client);
				expect((await page.rect('#last')).height).toBe(40);
				expect(await touched(page, '#last')).toEqual([true, true]);
			} finally {
				await page.close();
			}
		});
	}
});

describe('a segmented control', () => {
	for (const [name, id, segment] of [
		['buttons', '#buttons', 'button'],
		['links', '#links', 'a'],
		['radios', '#radios', 'label']
	]) {
		it(`of ${name} is 48, as the main button, and each segment takes a touch within 44`, async () => {
			const page = await open('seg');
			try {
				expect((await page.rect(id)).height).toBe(48);
				const one = `${id} > ${segment}:last-of-type`;
				expect((await page.rect(one)).height).toBe(40);
				expect(await touched(page, one)).toEqual([true, true]);
			} finally {
				await page.close();
			}
		});
	}
});

describe('the large icon button', () => {
	it('is 48 by 48, as the button beside it', async () => {
		const page = await open('icon');
		try {
			const [large, beside] = [await page.rect('#large'), await page.rect('#beside')];
			expect([large.width, large.height]).toEqual([48, 48]);
			expect(beside.height).toBe(large.height);
		} finally {
			await page.close();
		}
	});
});

const heights = (page: Opened, kind: 'one' | 'more') =>
	page.raw.locator(`.t-row[data-${kind}]`).evaluateAll((rows, kind) => Object.fromEntries(rows.map((row) => [row.getAttribute(`data-${kind}`), row.getBoundingClientRect().height])), kind);

describe('a loose row', () => {
	it('of one line is 52, as a field or an option, also with a control, a lock or in the place of what was removed', async () => {
		const page = await open('rows');
		try {
			const names = ['text', 'chevron', 'badge', 'icon button', 'menu', 'switch', 'small button', 'locked', 'opens', 'sell', 'removed'];
			// Any control up to 52 high, directly or in a wrapper, and the place of what was removed with one
			names.push('button', 'large icon button', 'stepper', 'wrapped in a div', 'wrapped in a span', 'pill', 'segmented control', 'removed with a large button', 'sheet of actions');
			expect(await heights(page, 'one')).toEqual(Object.fromEntries(names.map((name) => [name, 52])));
		} finally {
			await page.close();
		}
	});

	it('keeps the height of its control to be touched when it is 52', async () => {
		const page = await open('rows');
		try {
			expect((await page.rect('[data-one="icon button"] .t-iconbtn')).height).toBe(44);
			expect((await page.rect('[data-one="small button"] .t-btn')).height).toBe(40);
		} finally {
			await page.close();
		}
	});

	it('with a second line, a photo or its place, a struck price or tags keeps its height', async () => {
		const page = await open('rows');
		try {
			expect(await heights(page, 'more')).toEqual({ detail: 72, 'opens with detail': 72, photo: 72, image: 72, 'place of a photo': 72, 'struck price': 72, tags: 74 });
		} finally {
			await page.close();
		}
	});

	it('of one line whose name takes two keeps 12 above and below it', async () => {
		const page = await open('rows');
		try {
			const [row, name] = [await page.rect('#long'), await page.rect('#long > span')];
			expect(name.height).toBe(48);
			expect([name.top - row.top, row.bottom - name.bottom]).toEqual([12, 12]);
		} finally {
			await page.close();
		}
	});
});

/** Where the line above a row starts and ends, and where its text starts, from the left edge of the row. */
const lineOf = (page: Opened, row: string) =>
	page.raw.locator(row).evaluate((el) => {
		const style = getComputedStyle(el);
		return {
			border: style.borderTopWidth,
			drawn: style.backgroundImage.startsWith('linear-gradient('),
			position: style.backgroundPosition,
			size: style.backgroundSize,
			text: el.querySelector('dt')!.getBoundingClientRect().left - el.getBoundingClientRect().left
		};
	});

describe('the line between two rows of a data list', () => {
	it('starts where the text starts in a group', async () => {
		const page = await open('data');
		try {
			expect(await lineOf(page, '#group-2')).toEqual({ border: '0px', drawn: true, position: '8px 0px', size: 'calc(100% - 16px) 1px', text: 8 });
			expect((await page.style('#group > div:first-child', ['backgroundImage'])).backgroundImage).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('keeps the shape of a group for the list in a group inside a card', async () => {
		const page = await open('data');
		try {
			expect(await lineOf(page, '#boxed-2')).toEqual({ border: '0px', drawn: true, position: '8px 0px', size: 'calc(100% - 16px) 1px', text: 8 });
		} finally {
			await page.close();
		}
	});

	it('runs across a plain card too, where the data lines up with the title', async () => {
		const page = await open('data');
		try {
			expect(await lineOf(page, '#simple-2')).toEqual({ border: '0px', drawn: true, position: '0px 0px', size: '100% 1px', text: 0 });
			expect((await page.rect('#simple-term')).left).toBe((await page.rect('#simple-title')).left);
		} finally {
			await page.close();
		}
	});

	it('leaves a row the color a product gives it', async () => {
		const page = await open('data');
		try {
			expect(await page.style('#tinted', ['backgroundColor'])).toEqual({ backgroundColor: 'rgb(255, 0, 0)' });
			expect((await page.style('#tinted', ['backgroundImage'])).backgroundImage).toContain('linear-gradient(');
		} finally {
			await page.close();
		}
	});

	it('starts where the text starts in a card, where the data lines up with the title', async () => {
		const page = await open('data');
		try {
			expect(await lineOf(page, '#card-2')).toEqual({ border: '0px', drawn: true, position: '0px 0px', size: '100% 1px', text: 0 });
			expect((await page.rect('#card-term')).left).toBe((await page.rect('#title')).left);
			expect((await page.rect('#card-value')).right).toBe((await page.rect('#card-2')).right);
			expect((await page.style('#card dl > div:first-child', ['backgroundImage'])).backgroundImage).toBe('none');
		} finally {
			await page.close();
		}
	});
});

describe('a data list', () => {
	it('is set in the letter of the rows that are touched, 16 with a line of 24', async () => {
		const page = await open('data');
		try {
			for (const id of ['#group dt', '#group dd', '#card-term', '#card-value']) {
				expect(await page.style(id, ['fontSize', 'lineHeight']), id).toEqual({ fontSize: '16px', lineHeight: '24px' });
			}
		} finally {
			await page.close();
		}
	});
});

describe('the plain card', () => {
	it('has a padding of 20, as the other cards', async () => {
		const page = await open('card');
		try {
			expect(await page.style('#plain', ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'])).toEqual({ paddingTop: '20px', paddingRight: '20px', paddingBottom: '20px', paddingLeft: '20px' });
		} finally {
			await page.close();
		}
	});
});

/** A field stepper has the shape of a field: 52 high with the corners of one, and its less and its more inside, each of 44. */
async function shapedAsField(page: Opened, box: string, radius: string) {
	expect((await page.rect(box)).height, box).toBe(52);
	expect((await page.style(box, ['borderTopLeftRadius'])).borderTopLeftRadius, box).toBe(radius);
	const outer = await page.rect(box);
	for (const button of [`${box} > button:first-of-type`, `${box} > button:last-of-type`]) {
		const inner = await page.rect(button);
		expect([inner.width, inner.height], button).toEqual([44, 44]);
		expect(inner.left >= outer.left && inner.right <= outer.right && inner.top >= outer.top && inner.bottom <= outer.bottom, button).toBe(true);
	}
}

describe('a field stepper', () => {
	it('has the shape of a field, with its less and its more inside', async () => {
		const page = await open('field');
		try {
			await shapedAsField(page, '#alone-box', '16px');
		} finally {
			await page.close();
		}
	});

	it('has that shape in both boxes of a pair of numbers, also at 320, with room for the number', async () => {
		const page = await open('field', { width: 320 });
		try {
			for (const box of ['#first-box', '#second-box']) await shapedAsField(page, box, '16px');
			for (const input of ['#first', '#second']) {
				const fits = await page.raw.locator(input).evaluate((el) => el.scrollWidth <= el.clientWidth);
				expect(fits, input).toBe(true);
			}
		} finally {
			await page.close();
		}
	});
});
