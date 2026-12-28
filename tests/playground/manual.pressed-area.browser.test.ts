import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const pages = readdirSync(fileURLToPath(new URL('./manual/docs/', import.meta.url)))
	.filter((name) => name.endsWith('.ts') && name !== 'types.ts')
	.map((name) => name.replace(/\.ts$/, ''));

/**
 * What a button paints when pressed stays inside the content of the block it sits in. Left out: what floats over a corner on
 * purpose (the camera of a photo), what paints nothing when pressed (a grip), and what sits in a row that scrolls sideways.
 */
const PRESSED = '.t-btn, .t-iconbtn, .t-foot .social a';
const APART = '.t-upload-cam, .t-grip';

describe('the pressed area of a button in the manual', () => {
	for (const name of pages) {
		it(`stays inside the content of its block in ${name}, at 390`, async () => {
			const page = await openManual(`components/${name}`, { width: 390, height: 844, touch: true });
			try {
				const out = await page.raw.evaluate(
					({ pressed, apart }) =>
						[...document.querySelectorAll<HTMLElement>(`[data-stage] :is(${pressed})`)].flatMap((button) => {
							if (button.matches(apart)) return [];
							const box = button.getBoundingClientRect();
							// What is around it with no box of its own, as a Tooltip, is not its block
							let parent = button.parentElement!;
							while (getComputedStyle(parent).display === 'contents') parent = parent.parentElement!;
							const style = getComputedStyle(parent);
							if (!box.width || /auto|scroll/.test(style.overflowX)) return [];
							const around = parent.getBoundingClientRect();
							const edges = [
								around.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft) - box.left,
								box.right - (around.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight))
							];
							return edges.some((edge) => edge > 0.5) ? [`${button.className} in ${parent.className || parent.tagName}: ${edges.map(Math.round).join(', ')}`] : [];
						}),
					{ pressed: PRESSED, apart: APART }
				);
				expect(out).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}
});
