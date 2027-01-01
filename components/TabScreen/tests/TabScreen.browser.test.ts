import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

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
				return { screen: box('.t-screen'), head: box('.t-screen-body > header'), bar: box('.t-tabbar-wrap'), summary: box('.t-sumbar-wrap'), last: box('#list > :last-child, #only'), height: document.documentElement.scrollHeight };
			});
		const top = await read();
		await page.scrollTo(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight));
		return { top, end: await read() };
	} finally {
		await page.close();
	}
}

describe('TabScreen', () => {
	for (const [name, props] of [
		['a long list', { lines: '30' }],
		['a summary bar over the tabs', { lines: '30', summary: 'yes' }],
		['a summary bar that carries something above it', { lines: '30', summary: 'yes', over: 'yes' }],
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

	for (const [name, props] of [
		['a long list', { lines: '30' }],
		['a summary bar', { lines: '30', summary: 'yes' }],
		['a summary bar that carries something above it', { lines: '30', summary: 'yes', over: 'yes' }]
	] as const) {
		it(`draws with no tabs the same frame and the same room below as the classes alone, with ${name}`, async () => {
			const classes = await frame({ ...props, bare: 'yes' }, 390);
			const component = await frame({ ...props, bare: 'yes', component: 'yes' }, 390);
			expect(component).toEqual(classes);
			expect(component.end.bar).toBeNull();
			const { last, summary, height } = component.end;
			// The last element ends 24 above the summary bar, or 24 above the end of the screen with nothing fixed there
			expect(summary ? summary[0] - (last![0] + last![3]) : 844 - (last![0] + last![3])).toBe(24);
			expect(height).toBeGreaterThan(844);
		});
	}

	it('puts the back arrow at the top left with the actions at the right of its line, the title 12 under them, and keeps the tab bar at 390', async () => {
		const page = await openFixture('TabScreenFixture', { ...phone, theme: behaviorThemes[0], props: { component: 'yes', back: 'yes' } });
		try {
			const body = await page.rect('.t-screen-body');
			const arrow = await page.rect('.t-appbar-back a.t-iconbtn');
			const title = await page.rect('.t-appbar h1');
			const row = await page.rect('.t-appbar-row');
			const create = await page.rect('.t-appbar-acts > [aria-label="Crear"]');
			const bar = await page.rect('.t-tabbar-wrap');
			expect(Math.round(arrow.left)).toBe(Math.round(row.left));
			expect(Math.round(arrow.width)).toBe(44);
			expect(Math.round(title.top - arrow.bottom)).toBe(12);
			expect([create.top, create.bottom]).toEqual([arrow.top, arrow.bottom]);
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
			expect(await page.attribute('.t-appbar-back a.t-iconbtn', 'href')).toBe('#origen');
			await page.raw.click('.t-appbar-back a.t-iconbtn');
			expect(await page.evaluate<string>('location.hash')).toBe('#origen');
		} finally {
			await page.close();
		}
	});
});

describe('the head of a tab screen', () => {
	it('writes a line under the title, and keeps its buttons in view as the page scrolls when it is asked', async () => {
		const page = await openFixture('TabScreenFixture', { ...phone, theme: behaviorThemes[0], props: { component: 'yes', back: 'yes', lines: '30', subtitle: 'Los de hoy', sticky: 'yes' } });
		try {
			const [title, line] = [await page.rect('.t-appbar h1'), await page.rect('.t-appbar p')];
			expect(line.top - title.bottom).toBe(4);
			const before = [await page.rect('.t-appbar-back a'), await page.rect('[aria-label="Crear"]')];
			await page.evaluate(() => window.scrollTo(0, 400));
			await page.settled();
			expect([await page.rect('.t-appbar-back a'), await page.rect('[aria-label="Crear"]')]).toEqual(before);
			expect(await page.style('.t-appbar-name', ['visibility'])).toEqual({ visibility: 'visible' });
		} finally {
			await page.close();
		}
	});

	it('says the state of what it shows under the title, and before its name as the page scrolls', async () => {
		const page = await openFixture('TabScreenFixture', { ...phone, theme: behaviorThemes[0], props: { component: 'yes', back: 'yes', lines: '30', sticky: 'yes', status: 'En curso' } });
		try {
			const [title, mark] = [await page.rect('.t-appbar h1'), await page.rect('.t-appbar-title .t-badge')];
			expect([mark.left - title.left, mark.top - title.bottom]).toEqual([0, 4]);
			await page.evaluate(() => window.scrollTo(0, 400));
			await page.settled();
			const [symbol, name] = [await page.rect('.t-appbar-now .t-badge'), await page.rect('.t-appbar-name')];
			expect([symbol.width, name.left - symbol.right]).toEqual([16, 8]);
		} finally {
			await page.close();
		}
	});

	it('keeps the form of a phone at any width', async () => {
		const page = await openFixture('TabScreenFixture', { width: 1280, height: 844, theme: behaviorThemes[0], props: { component: 'yes', back: 'yes' } });
		try {
			expect(await page.style('.t-appbar h1', ['fontSize'])).toEqual({ fontSize: '28px' });
			expect((await page.rect('.t-appbar h1')).top - (await page.rect('.t-appbar-back a')).bottom).toBe(12);
		} finally {
			await page.close();
		}
	});
});

describe('the focus at the foot of a tab screen (TELAR-465)', () => {
	for (const [name, props, over] of [
		['the tab bar', { lines: '30', field: 'yes' }, '.t-tabbar-wrap'],
		['a summary bar over the tabs', { lines: '30', field: 'yes', summary: 'yes' }, '.t-sumbar-wrap'],
		['the summary bar of a screen with no tabs', { lines: '30', field: 'yes', summary: 'yes', bare: 'yes' }, '.t-sumbar-wrap'],
		['what a summary bar over the tabs carries above it', { lines: '30', field: 'yes', summary: 'yes', over: 'yes' }, '#above'],
		['what the summary bar of a screen with no tabs carries above it', { lines: '30', field: 'yes', summary: 'yes', over: 'yes', bare: 'yes' }, '#above']
	] as const) {
		for (const component of ['', 'yes']) {
			it(`brings the field that takes the focus above ${name}, with its error line in view${component ? ' (component)' : ''}`, async () => {
				const page = await openFixture('TabScreenFixture', { ...phone, theme: behaviorThemes[0], props: { ...props, component } });
				try {
					await page.evaluate(() => window.scrollTo(0, 0));
					// With the page at the top, Tab from the last row brings the field into view as the browser does
					await page.evaluate(() => document.querySelector<HTMLElement>('#list > :last-child')!.focus({ preventScroll: true }));
					await page.raw.keyboard.press('Tab');
					await page.raw.waitForFunction(() => document.activeElement?.id === 'foot');
					// The browser brings it into view, and the screen takes it above its bar
					await page.raw.waitForFunction((bar) => Math.round(document.querySelector('#foot-error')!.getBoundingClientRect().bottom) <= Math.round(document.querySelector(bar)!.getBoundingClientRect().top), over, { timeout: 5000 }).catch(() => {});
					await page.quiet();
					const seen = await page.raw.evaluate((bar) => ({
						error: Math.round(document.querySelector('#foot-error')!.getBoundingClientRect().bottom),
						bar: Math.round(document.querySelector(bar)!.getBoundingClientRect().top)
					}), over);
					expect(seen.error, JSON.stringify(seen)).toBeLessThanOrEqual(seen.bar);
				} finally {
					await page.close();
				}
			});
		}
	}

	for (const bare of ['', 'yes']) {
		for (const component of ['', 'yes']) {
			it(`brings the last row that takes the focus above what the summary bar carries${bare ? ' with no tabs' : ''}${component ? ' (component)' : ''}`, async () => {
				const page = await openFixture('TabScreenFixture', { ...phone, theme: behaviorThemes[0], props: { lines: '30', summary: 'yes', over: 'yes', bare, component } });
				try {
					await page.evaluate(() => document.querySelector<HTMLElement>('#list > :nth-last-child(2)')!.focus({ preventScroll: true }));
					await page.raw.keyboard.press('Tab');
					await page.raw.waitForFunction(() => document.activeElement === document.querySelector('#list > :last-child'));
					await page.raw.waitForFunction(() => Math.round(document.querySelector('#above')!.getBoundingClientRect().top - document.querySelector('#list > :last-child')!.getBoundingClientRect().bottom) >= 4, undefined, { timeout: 5000 }).catch(() => {});
					await page.quiet();
					const row = await page.rect('#list > :last-child');
					const above = await page.rect('#above');
					// The ring of the focus goes around the row, so it needs air too
					expect(Math.round(above.top - row.bottom)).toBeGreaterThanOrEqual(4);
				} finally {
					await page.close();
				}
			});
		}
	}
});
