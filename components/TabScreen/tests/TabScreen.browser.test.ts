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
});
