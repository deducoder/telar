import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The delete action of an open sheet: where it sits against what is above it and against the body that holds it. */
async function read(disabled: boolean, theme: string) {
	const page = await openFixture('SheetDeleteStyleFixture', { width: 390, height: 844, theme, props: disabled ? { disabled: '1' } : {} });
	try {
		return await page.raw.evaluate(() => {
			const body = document.querySelector<HTMLElement>('.t-sheet .body')!;
			const block = body.querySelector<HTMLElement>('.t-sheet-delete')!;
			const button = block.querySelector<HTMLElement>('button')!;
			const help = block.querySelector<HTMLElement>('.t-help');
			const style = getComputedStyle(body);
			const [above, own, inner, why] = [body.querySelector('#above')!, button, body, help].map((one) => one?.getBoundingClientRect());
			const content = { left: inner!.left + parseFloat(style.paddingLeft), right: inner!.right - parseFloat(style.paddingRight) };
			return {
				last: body.lastElementChild === block,
				gap: Math.round(own!.top - above!.bottom),
				width: [Math.round(own!.left - content.left), Math.round(content.right - own!.right)],
				opacity: getComputedStyle(button).opacity,
				why: why ? { under: Math.round(why.top - own!.bottom), centered: Math.abs(why.left + why.width / 2 - (own!.left + own!.width / 2)) < 1, align: getComputedStyle(help!).textAlign } : null
			};
		});
	} finally {
		await page.close();
	}
}

for (const theme of behaviorThemes) {
	describe(`the delete action at the end of a sheet (${theme})`, () => {
		it('is the last of the body, 24 under what is above it, at the full width of the body', async () => {
			expect(await read(false, theme)).toEqual({ last: true, gap: 24, width: [0, 0], opacity: '1', why: null });
		});

		it('is at half when it cannot be used, with its reason centered 8 under it', async () => {
			const found = await read(true, theme);
			expect([found.gap, found.opacity, found.why]).toEqual([24, '0.5', { under: 8, centered: true, align: 'center' }]);
		});
	});
}
