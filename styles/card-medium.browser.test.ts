import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** The title and the status of a head, and its height. */
const head = (id: string) => {
	const host = document.querySelector(`#${id} .t-card-head`)!;
	const badge = host.querySelector(':scope > .t-badge')!;
	return {
		title: Math.round(host.firstElementChild!.getBoundingClientRect().width),
		status: Math.round(badge.getBoundingClientRect().width),
		cut: badge.scrollWidth > badge.clientWidth,
		head: Math.round(host.getBoundingClientRect().height)
	};
};

for (const theme of behaviorThemes) {
	describe(`a status with fill that fits beside its title (${theme})`, () => {
		it.each([
			{ width: 390, id: 'one', title: 181, height: 42 },
			{ width: 390, id: 'two', title: 181, height: 42 },
			{ width: 390, id: 'one-card', title: 181, height: 42 },
			{ width: 390, id: 'two-card', title: 181, height: 42 },
			{ width: 320, id: 'one', title: 111, height: 42 },
			{ width: 320, id: 'two', title: 111, height: 66 },
			{ width: 320, id: 'one-card', title: 111, height: 42 },
			{ width: 320, id: 'two-card', title: 111, height: 66 }
		])('is drawn whole and leaves the title as it was: $id at $width', async ({ width, id, title, height }) => {
			const page = await openFixture('CardMediumFixture', { theme, width, height: 1600 });
			try {
				const found = await page.raw.evaluate(head, id);
				expect({ cut: found.cut, head: found.head }).toEqual({ cut: false, head: height });
				// WebKit draws the text of the status a pixel wider than Chromium
				expect(Math.abs(found.title - title), `title ${found.title}`).toBeLessThanOrEqual(1);
				expect(Math.abs(found.status - 125), `status ${found.status}`).toBeLessThanOrEqual(1);
			} finally {
				await page.close();
			}
		});
	});

	describe(`a title with a very long word beside a long status (${theme})`, () => {
		it.each([390, 320])('keeps 128 of it at %i, and the status is cut', async (width) => {
			const page = await openFixture('CardMediumFixture', { theme, width, height: 1600 });
			try {
				const { title, cut } = await page.raw.evaluate(head, 'long-word');
				expect({ title, cut }).toEqual({ title: 128, cut: true });
			} finally {
				await page.close();
			}
		});
	});
}
