import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

// Buttons weigh less than what is around them: fields, options, bars and layers keep their own measures
const phone = { width: 390, height: 844, touch: true } as const;

describe('the height of a button', () => {
	it('is 48 with 24 at each side for the main action of a view', async () => {
		const page = await openFixture('ButtonSizeFixture', { ...phone, props: { part: 'buttons' } });
		try {
			expect((await page.rect('#primary')).height).toBe(48);
			expect(await page.style('#primary', ['paddingLeft', 'paddingRight'])).toEqual({ paddingLeft: '24px', paddingRight: '24px' });
		} finally {
			await page.close();
		}
	});

	it('is 48 for a text button lined up with its block', async () => {
		const page = await openFixture('ButtonSizeFixture', { ...phone, props: { part: 'buttons' } });
		try {
			expect((await page.rect('#flush')).height).toBe(48);
		} finally {
			await page.close();
		}
	});

	// Inside a card the foot sizes its buttons by itself; anywhere else the product writes t-btn--small
	const small = ['#small', '#flush-small', '#small-icon', '#card-no', '#card-yes', '#sell'];

	it('is 40 with 16 at each side and letters of 15 inside a card or a section', async () => {
		const page = await openFixture('ButtonSizeFixture', { ...phone, props: { part: 'buttons' } });
		try {
			for (const id of small) {
				expect((await page.rect(id)).height, id).toBe(40);
				expect((await page.style(id, ['fontSize'])).fontSize, id).toBe('15px');
			}
			for (const id of ['#small', '#card-no', '#card-yes', '#sell']) expect(await page.style(id, ['paddingLeft', 'paddingRight']), id).toEqual({ paddingLeft: '16px', paddingRight: '16px' });
			const icon = await page.rect('#ico');
			expect([icon.width, icon.height]).toEqual([20, 20]);
		} finally {
			await page.close();
		}
	});

	it('takes a touch within 44 when it looks 40', async () => {
		const page = await openFixture('ButtonSizeFixture', { ...phone, props: { part: 'buttons' } });
		try {
			for (const id of small) {
				await page.raw.locator(id).scrollIntoViewIfNeeded();
				const box = await page.rect(id);
				// 1.5 px outside its top and its bottom edge is inside the 44 the button takes
				const hit = await page.raw.evaluate(
					([selector, x, above, below]) => [above, below].map((y) => document.elementFromPoint(x as number, y as number)?.closest(selector as string) !== null),
					[id, box.left + box.width / 2, box.top - 1.5, box.bottom + 1.5] as const
				);
				expect(hit, id).toEqual([true, true]);
			}
		} finally {
			await page.close();
		}
	});
});

describe('the foot of a fixed card', () => {
	it('holds buttons of 40, touched in 44, and is as tall with the help that stands in their place', async () => {
		const page = await openFixture('ButtonSizeFixture', { ...phone, props: { part: 'fixed' } });
		try {
			for (const id of ['#fixed-no', '#fixed-yes']) {
				const box = await page.rect(id);
				expect(box.height, id).toBe(40);
				const hit = await page.raw.evaluate(([x, above, below]) => [above, below].map((y) => document.elementFromPoint(x, y)?.id), [box.left + box.width / 2, box.top - 1.5, box.bottom + 1.5] as const);
				expect(hit, id).toEqual([id.slice(1), id.slice(1)]);
			}
			expect([(await page.rect('#fixed-foot')).height, (await page.rect('#help-foot')).height]).toEqual([40, 40]);
		} finally {
			await page.close();
		}
	});
});

describe('a sheet of a desktop that ends in a small button', () => {
	for (const [end, name] of [['add', 'the add button'], ['place', 'the pair of a place']]) {
		it(`does not scroll when its content fits and ends in ${name}, which is still touched under its edge`, async () => {
			const page = await openFixture('ButtonSizeFixture', { width: 1280, height: 800, props: { part: 'sheet-end', end } });
			try {
				const body = await page.raw.locator('#body').evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
				expect(body.scroll).toBe(body.client);
				const last = await page.rect('#last');
				expect(await page.raw.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id, [last.left + last.width / 2, last.bottom + 1.5] as const)).toBe('last');
			} finally {
				await page.close();
			}
		});
	}
});

describe('what stays as it is around the buttons', () => {
	it('keeps a field, an option and a checked option at 52', async () => {
		const page = await openFixture('ButtonSizeFixture', phone);
		try {
			for (const id of ['#field', '#choice', '#checked', '#radio']) expect((await page.rect(id)).height, id).toBe(52);
		} finally {
			await page.close();
		}
	});

	it('keeps the tab bar, a header and the summary bar at 64', async () => {
		const page = await openFixture('ButtonSizeFixture', phone);
		try {
			for (const id of ['#tabbar', '#header', '#sumbar']) expect((await page.rect(id)).height, id).toBe(64);
		} finally {
			await page.close();
		}
	});

	it('changes only the buttons of a sheet, a dialog and a menu', async () => {
		const open = (part: string) => openFixture('ButtonSizeFixture', { ...phone, props: { part } });
		const dialog = await open('dialog');
		try {
			expect(await dialog.style('#dialog', ['paddingTop', 'paddingRight', 'paddingBottom', 'rowGap'])).toEqual({ paddingTop: '32px', paddingRight: '24px', paddingBottom: '16px', rowGap: '8px' });
			expect((await dialog.rect('#dialog')).width).toBe(342);
		} finally {
			await dialog.close();
		}
		const sheet = await open('sheet');
		try {
			expect(await sheet.style('#sheet', ['paddingTop', 'paddingRight', 'paddingBottom', 'rowGap'])).toEqual({ paddingTop: '16px', paddingRight: '16px', paddingBottom: '20px', rowGap: '16px' });
			expect((await sheet.rect('#sheet-head')).height).toBe(28);
			expect((await sheet.rect('#sheet-field')).height).toBe(52);
		} finally {
			await sheet.close();
		}
		const menu = await open('menu');
		try {
			expect(await menu.style('#menu', ['paddingTop', 'paddingRight', 'rowGap'])).toMatchObject({ paddingTop: '8px', paddingRight: '8px' });
			expect((await menu.rect('#option')).height).toBe(44);
		} finally {
			await menu.close();
		}
	});
});
