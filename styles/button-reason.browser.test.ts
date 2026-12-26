import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

/** The reason of each disabled button against its button, and its button against one with no reason. */
const read = async (width: number, props: Record<string, string> = {}) => {
	const page = await openFixture('ButtonReasonFixture', { width, height: 844, theme: behaviorThemes[0], props });
	try {
		return await page.raw.evaluate(() =>
			[...document.querySelectorAll('[data-place]')].map((place) => {
				const [off, plain] = [...place.querySelectorAll('button')].map((one) => one.getBoundingClientRect());
				const help = place.querySelector<HTMLElement>('.t-help')!;
				const why = help.getBoundingClientRect();
				const text = document.createRange();
				text.selectNodeContents(help);
				const lines = [...text.getClientRects()];
				return {
					under: Math.round(why.top - off.bottom),
					sides: [Math.round(why.left - off.left), Math.round(off.right - why.right)],
					centered: lines.every((line) => Math.abs(line.left + line.width / 2 - (off.left + off.width / 2)) < 1),
					button: [off.left - plain.left, off.right - plain.right, off.height - plain.height].map(Math.round),
					width: Math.round(off.width)
				};
			})
		);
	} finally {
		await page.close();
	}
};

describe('the reason of a disabled button at full width', () => {
	for (const [width, button] of [[390, 358], [1280, 432]] as const) {
		it(`is centered 8 under it and as wide as it, which stays where it would be without a reason (${width})`, async () => {
			const one = { under: 8, sides: [0, 0], centered: true, button: [0, 0, 0], width: button };
			expect(await read(width)).toEqual([one, one, one]);
			expect(await read(width, { disabledReason: 'Falta el nombre.' })).toEqual([one, one, one]);
		});
	}
});
