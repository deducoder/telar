import type { Page } from 'playwright';

/** Every text a page draws in 600 or more, the examples in a frame of their own included: Telar writes in 400 and 500, and what a browser draws bold on its own is only seen drawn. */
export async function heavyTexts(page: Page): Promise<string[]> {
	const found = await Promise.all(
		page.frames().map((frame) =>
			frame.evaluate(() =>
				[...document.querySelectorAll('body *')]
					.filter((one) => one.getClientRects().length && [...one.childNodes].some((node) => node.nodeType === 3 && node.textContent!.trim()) && Number(getComputedStyle(one).fontWeight) >= 600)
					.map((one) => `${one.tagName.toLowerCase()} ${getComputedStyle(one).fontWeight} ${one.textContent!.trim().slice(0, 40)}`)
			)
		)
	);
	return found.flat();
}
