import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Where the row that folds `name` and its first page are, from the top and the bottom of what the list scrolls in: the box, or the screen. */
const places = (page: FixturePage, name: string, scroll: 'box' | 'page') =>
	page.raw.evaluate(
		({ name, scroll }) => {
			const head = [...document.querySelectorAll('button.t-contents-head')].find((one) => one.textContent!.trim() === name)!;
			const around = scroll === 'box' ? document.getElementById('box')!.getBoundingClientRect() : { top: 0, bottom: innerHeight };
			const row = head.getBoundingClientRect();
			const first = head.nextElementSibling!.firstElementChild!.getBoundingClientRect();
			return { above: row.top - around.top, below: around.bottom - first.bottom, open: head.getAttribute('aria-expanded') };
		},
		{ name, scroll }
	);

describe('Contents in a box that scrolls', () => {
	for (const scroll of ['box', 'page'] as const) {
		it(`leaves in view the row that was pressed and its pages when the group that closes was above it, read to its end (${scroll})`, async () => {
			const page = await openFixture('ContentsComponentFixture', { props: { scroll }, height: scroll === 'page' ? 420 : undefined });
			try {
				for (const name of ['Forma', 'Capas', 'Color']) {
					await page.raw.locator('button.t-contents-head', { hasText: name }).click();
					const seen = await places(page, name, scroll);
					expect(seen.open, name).toBe('true');
					expect(seen.above, name).toBeGreaterThanOrEqual(-0.5);
					expect(seen.below, name).toBeGreaterThanOrEqual(-0.5);
				}
			} finally {
				await page.close();
			}
		});
	}

	it('brings the open page into view in the box it scrolls in', async () => {
		for (const current of ['#forma-6', '#capa-8']) {
			const page = await openFixture('ContentsComponentFixture', { props: { current } });
			try {
				const seen = await page.raw.evaluate(() => {
					const box = document.getElementById('box')!.getBoundingClientRect();
					const link = document.querySelector('a[aria-current="page"]')!.getBoundingClientRect();
					return { top: link.top - box.top, bottom: box.bottom - link.bottom };
				});
				expect(seen.top, current).toBeGreaterThanOrEqual(0);
				expect(seen.bottom, current).toBeGreaterThanOrEqual(0);
			} finally {
				await page.close();
			}
		}
	});

	it('does not move the page to show the open page when the list goes by with the page', async () => {
		const page = await openFixture('ContentsComponentFixture', { props: { scroll: 'page', current: '#capa-8' }, height: 420 });
		try {
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
