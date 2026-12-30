import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** The opacity of a color as the browser gives it: `rgb()` is whole, `rgba()` and `color(...)` carry it last. */
const alpha = (color: string) => {
	const parts = color.match(/[\d.]+/g)!.map(Number);
	return color.startsWith('rgb(') ? 1 : parts.at(-1)!;
};

for (const theme of behaviorThemes) {
	describe(`the pill with the two actions of a page (${theme})`, () => {
		it('puts the two actions in one pill with no line between them, the one of most value at the left, at the right of the title, and leaves one action alone', async () => {
			const page = await openFixture('HeadPillFixture', { width: 390, height: 700, theme });
			try {
				await page.fontsDrawn();
				const read = await page.raw.locator('#two').evaluate((head) => {
					const pill = head.querySelector<HTMLElement>('.t-headpill')!;
					const [title, box] = [head.querySelector('h1')!, pill].map((one) => one.getBoundingClientRect());
					const halves = Array.from(pill.children);
					const lines = [pill, ...halves].flatMap((one) => {
						const css = getComputedStyle(one);
						return [css.borderLeftWidth, css.borderRightWidth, css.borderTopWidth, css.boxShadow];
					});
					return {
						labels: halves.map((one) => one.getAttribute('aria-label')),
						size: [Math.round(box.width), Math.round(box.height)],
						halves: halves.map((one) => [Math.round(one.getBoundingClientRect().left - box.left), Math.round(one.getBoundingClientRect().width), getComputedStyle(one).backgroundColor]),
						right: Math.round(head.getBoundingClientRect().right - box.right),
						centered: Math.abs(box.top + box.height / 2 - (title.top + title.height / 2)) < 1,
						after: box.left >= title.right,
						veiled: getComputedStyle(pill).backgroundColor !== 'rgba(0, 0, 0, 0)',
						lines: [...new Set(lines)]
					};
				});
				// The halves draw nothing of their own at rest: the pill is one piece, and a half is as round as any icon button, 8 away from the other
				expect(read).toEqual({
					labels: ['Leer código', 'Más opciones'],
					size: [96, 44],
					halves: [
						[0, 44, 'rgba(0, 0, 0, 0)'],
						[52, 44, 'rgba(0, 0, 0, 0)']
					],
					right: 0,
					centered: true,
					after: true,
					veiled: true,
					lines: ['0px', 'none']
				});
				expect(await page.raw.locator('#one').evaluate((head) => [head.querySelector('.t-headpill') !== null, head.querySelector('.t-iconbtn')!.getBoundingClientRect().height])).toEqual([false, 44]);
			} finally {
				await page.close();
			}
		});

		it('answers only with the half that is passed over or touched, the way a lone icon button does', async () => {
			const page = await openFixture('HeadPillFixture', { width: 390, height: 700, theme });
			try {
				const seen = await page.raw.locator('#two').evaluate((head) => {
					const pill = head.querySelector<HTMLElement>('.t-headpill')!;
					const lone = head.parentElement!.querySelector<HTMLElement>('#one .t-iconbtn')!;
					/** The backgrounds of the pill and its halves, and of the lone button, with a state on one half and on the lone one. */
					const with_ = (state: string, at: number) => {
						const half = pill.children[at];
						[half, lone].forEach((one) => one.classList.add(state));
						const colors = [pill, ...pill.children, lone].map((one) => getComputedStyle(one).backgroundColor);
						[half, lone].forEach((one) => one.classList.remove(state));
						return colors;
					};
					const rest = [pill, ...pill.children].map((one) => getComputedStyle(one).backgroundColor);
					return { rest, states: ['is-hover', 'is-active'].flatMap((state) => [0, 1].map((at) => ({ state, at, colors: with_(state, at) }))) };
				});
				for (const { state, at, colors } of seen.states) {
					const [pill, ...rest] = colors;
					const lone = rest.pop()!;
					// Only that half changes: the pill and the other half stay as they were
					expect([pill, rest[1 - at]], `${state} ${at}`).toEqual([seen.rest[0], seen.rest[2 - at]]);
					// Over the veil of the pill, the half looks like a lone icon button in the same state
					const stacked = alpha(pill) + alpha(rest[at]) * (1 - alpha(pill));
					expect(stacked, `${state} ${at}`).toBeCloseTo(alpha(lone), 1);
				}
				// A real pointer over the left half changes that half and nothing else
				await page.raw.hover('#two .t-headpill > .t-iconbtn:first-child');
				await expect.poll(() => page.raw.locator('#two .t-headpill > .t-iconbtn:first-child').evaluate((one) => getComputedStyle(one).backgroundColor)).not.toBe(seen.rest[1]);
				expect(await page.raw.locator('#two .t-headpill').evaluate((pill) => [pill, pill.children[1]].map((one) => getComputedStyle(one).backgroundColor))).toEqual([seen.rest[0], seen.rest[2]]);
			} finally {
				await page.close();
			}
		});

		it('keeps the shape of a half whose button comes in a box of its own, as the ⋮ of a menu on a wide screen', async () => {
			const page = await openFixture('HeadPillFixture', { width: 1280, height: 700, theme });
			try {
				const read = await page.raw.locator('#wrapped .t-headpill').evaluate((pill) => ({
					size: [Math.round(pill.getBoundingClientRect().width), Math.round(pill.getBoundingClientRect().height)],
					halves: Array.from(pill.querySelectorAll('.t-iconbtn')).map((one) => {
						const style = getComputedStyle(one);
						return [Math.round(one.getBoundingClientRect().width), style.paddingLeft, style.paddingRight];
					})
				}));
				expect(read).toEqual({
					size: [96, 44],
					halves: [
						[44, '0px', '0px'],
						[44, '0px', '0px']
					]
				});
			} finally {
				await page.close();
			}
		});

		it('cuts a long title with «…» on a phone 320 wide, and the pill keeps its place and its size', async () => {
			const page = await openFixture('HeadPillFixture', { width: 320, height: 700, theme });
			try {
				await page.fontsDrawn();
				const read = await page.raw.locator('#long').evaluate((head) => {
					const title = head.querySelector('h1')!;
					const pill = head.querySelector('.t-headpill')!.getBoundingClientRect();
					return {
						cut: title.scrollWidth > title.clientWidth,
						ellipsis: getComputedStyle(title).textOverflow,
						lines: Math.round(title.getBoundingClientRect().height),
						pill: [Math.round(pill.width), Math.round(pill.height), Math.round(pill.right)]
					};
				});
				expect(read).toEqual({ cut: true, ellipsis: 'ellipsis', lines: 36, pill: [96, 44, 320 - 16] });
			} finally {
				await page.close();
			}
		});
	});
}
