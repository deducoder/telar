import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the rows of a description list that are only read (${theme})`, () => {
		it('puts the brief value of a two-line row at its end, in the secondary text with tabular numbers, and the row does not change when touched or pointed at', async () => {
			const page = await openFixture('DlReadFixture', { theme, width: 360, height: 760 });
			try {
				const read = () =>
					page.raw.evaluate(() => {
						const row = document.querySelector('#two')!;
						const value = row.querySelector('dd')!;
						const probe = document.createElement('i');
						probe.style.color = 'var(--text-muted)';
						row.append(probe);
						const muted = getComputedStyle(probe).color;
						probe.remove();
						const r = row.getBoundingClientRect(), v = value.getBoundingClientRect(), name = row.querySelector('dt')!.getBoundingClientRect();
						const small = row.querySelector('dt small')!.getBoundingClientRect();
						return {
							end: Math.round(r.right - parseFloat(getComputedStyle(row).paddingRight) - v.right),
							muted: getComputedStyle(value).color === muted,
							tabular: getComputedStyle(value).fontVariantNumeric.includes('tabular-nums'),
							under: small.top >= name.top + 20,
							look: [getComputedStyle(row).backgroundColor, getComputedStyle(row).boxShadow, getComputedStyle(row).cursor]
						};
					});
				const rest = await read();
				expect(rest).toMatchObject({ end: 0, muted: true, tabular: true, under: true });
				await page.raw.hover('#two');
				expect((await read()).look).toEqual(rest.look);
				await page.raw.mouse.down();
				expect((await read()).look).toEqual(rest.look);
				await page.raw.mouse.up();
			} finally {
				await page.close();
			}
		});

		it('keeps the name of a one-line row whole and ends its long value in an ellipsis on a single line', async () => {
			const page = await openFixture('DlReadFixture', { theme, width: 360, height: 760 });
			try {
				const row = await page.raw.evaluate(() => {
					const row = document.querySelector('#one')!;
					const name = row.querySelector('dt')!, value = row.querySelector('dd')!;
					return {
						height: Math.round(row.getBoundingClientRect().height),
						whole: name.scrollWidth <= Math.ceil(name.getBoundingClientRect().width),
						cut: value.scrollWidth > value.clientWidth,
						ellipsis: getComputedStyle(value).textOverflow,
						lines: Math.round(value.getBoundingClientRect().height / parseFloat(getComputedStyle(value).lineHeight))
					};
				});
				expect(row).toEqual({ height: 48, whole: true, cut: true, ellipsis: 'ellipsis', lines: 1 });
			} finally {
				await page.close();
			}
		});

		it('keeps both rows inside their group on a narrow screen', async () => {
			const page = await openFixture('DlReadFixture', { theme, width: 320, height: 760 });
			try {
				const out = await page.raw.evaluate(() => {
					const group = document.querySelector('#group')!.getBoundingClientRect();
					return ['#two', '#one'].flatMap((id) =>
						Array.from(document.querySelectorAll(`${id}, ${id} *`)).filter((node) => node.getBoundingClientRect().right > group.right + 0.5).map(() => id)
					);
				});
				expect(out).toEqual([]);
			} finally {
				await page.close();
			}
		});
	});
}
