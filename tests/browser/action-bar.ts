import { openFixture, type FixturePage, type OpenOptions } from './harness';

/** Opens a list with its `ActionBar` as wide as a phone, gives its page to the test and closes it. */
export async function using(options: OpenOptions, test: (page: FixturePage) => Promise<void>): Promise<void> {
	const page = await openFixture('ActionBarPieceFixture', { width: 390, height: 844, ...options });
	try {
		await test(page);
	} finally {
		await page.close();
	}
}

/** The surface a person sees of the bar, which is what its actions are in. */
export const BAR = '.t-chosenbar-body';

/** Chooses or stops choosing the row of the list with this number. */
export const pick = (page: FixturePage, row: number) => page.raw.getByRole('checkbox', { name: `Elemento ${row}`, exact: true }).click();
/** Changes the actions or what is chosen as the product does by itself, and lets it be drawn. */
export const give = (page: FixturePage, detail: { names?: string; picked?: number[] }) =>
	page.raw.evaluate(async (detail) => {
		dispatchEvent(new CustomEvent('given', { detail }));
		await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
	}, detail);
export const bar = (page: FixturePage) => page.raw.getByRole('group', { name: 'Con lo elegido' });
export const heard = (page: FixturePage) => page.attribute('.telar', 'data-heard');
/** What has the focus: the name a screen reader says, or its tag. */
export const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? (document.activeElement?.textContent?.trim().slice(0, 40) || document.activeElement?.tagName));

/** Each action that is drawn: its box, and whether its name is whole inside it and inside the window. */
export const acts = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('.t-chosenbar-act')].map((one) => {
			const { left, right, width, height, bottom } = one.getBoundingClientRect();
			const name = one.querySelector<HTMLElement>('.t-chosenbar-name')!;
			const text = name.getBoundingClientRect();
			const icon = one.querySelector('.t-ico')!;
			return {
				name: name.textContent!.trim(),
				left,
				right,
				width,
				height,
				bottom,
				whole: name.scrollWidth <= name.clientWidth && text.left >= left - 0.5 && text.right <= right + 0.5 && left >= 0 && right <= innerWidth,
				icon: getComputedStyle(icon).opacity === '1' && icon.getBoundingClientRect().height === 24
			};
		})
	);
