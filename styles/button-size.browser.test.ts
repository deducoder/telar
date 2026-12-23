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
