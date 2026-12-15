import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;

/** The boxes of the frame, at the top and at the end of the page. */
async function frame(props: Record<string, string>, width: number) {
	const page = await openFixture('TabScreenFixture', { ...phone, width, theme: behaviorThemes[0], props });
	try {
		const read = () =>
			page.evaluate(() => {
				const box = (selector: string) => {
					const found = document.querySelector(selector);
					if (!found) return null;
					const { top, left, width, height } = found.getBoundingClientRect();
					return [top, left, width, height].map(Math.round);
				};
				return { screen: box('.t-screen'), head: box('.t-pagehead'), bar: box('.t-tabbar-wrap'), summary: box('.t-sumbar-wrap'), last: box('#list > :last-child, #only'), height: document.documentElement.scrollHeight };
			});
		const top = await read();
		await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
		await page.raw.waitForTimeout(100);
		return { top, end: await read() };
	} finally {
		await page.close();
	}
}

describe('TabScreen', () => {
	for (const [name, props] of [
		['a long list', { lines: '30' }],
		['a summary bar over the tabs', { lines: '30', summary: 'yes' }],
		['a single thing', { short: 'yes' }]
	] as const) {
		for (const width of [390, 1024]) {
			it(`draws the same frame and the same room below as the classes alone, with ${name} at ${width}`, async () => {
				const classes = await frame(props, width);
				const component = await frame({ ...props, component: 'yes' }, width);
				expect(component).toEqual(classes);
				expect(component.end.bar).not.toBeNull();
			});
		}
	}

	it('puts the back arrow at the top left, the title 12 under it with its actions at the right, and keeps the tab bar at 390', async () => {
		const page = await openFixture('TabScreenFixture', { ...phone, theme: behaviorThemes[0], props: { component: 'yes', back: 'yes' } });
		try {
			const body = await page.rect('.t-screen-body');
			const arrow = await page.rect('.t-pagehead > a.t-iconbtn');
			const title = await page.rect('.t-pagehead--tab > h1');
			const row = await page.rect('.t-pagehead > .t-pagehead--tab');
			const create = await page.rect('.t-pagehead--tab > [aria-label="Crear"]');
			const bar = await page.rect('.t-tabbar-wrap');
			expect(Math.round(arrow.left)).toBe(Math.round(row.left));
			expect(Math.round(arrow.width)).toBe(44);
			expect(Math.round(row.top - arrow.bottom)).toBe(12);
			expect(Math.round(title.left)).toBe(Math.round(arrow.left));
			expect(Math.round(row.width)).toBe(Math.round(body.width - 32));
			expect(Math.round(create.right)).toBe(Math.round(row.right));
			expect(bar.bottom).toBeLessThanOrEqual(844);
			expect(await page.attribute('.t-tabbar [aria-current="page"]', 'href')).toBe('#Elementos');
		} finally {
			await page.close();
		}
	});

	it('takes the back arrow to the page it came from, as a link that needs no script', async () => {
		const page = await openFixture('TabScreenFixture', { ...phone, theme: behaviorThemes[0], props: { component: 'yes', back: 'yes' } });
		try {
			expect(await page.attribute('.t-pagehead > a.t-iconbtn', 'href')).toBe('#origen');
			await page.raw.click('.t-pagehead > a.t-iconbtn');
			expect(await page.evaluate<string>('location.hash')).toBe('#origen');
		} finally {
			await page.close();
		}
	});
});
