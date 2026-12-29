import { openFixture, type FixturePage, type OpenOptions } from './harness';

export interface FileUploadOptions extends Omit<OpenOptions, 'props'> {
	/** What the product passes to `FileUpload`. */
	given?: object;
	/** The list it starts with. */
	start?: object[];
	/** The rest of the props of the fixture. */
	props?: Record<string, string>;
}

/** Opens a `FileUpload` in its fixture, gives its page to the test and closes it. */
export async function using({ given = {}, start, props = {}, ...rest }: FileUploadOptions, test: (page: FixturePage) => Promise<void>): Promise<void> {
	const page = await openFixture('FileUploadFixture', { ...rest, props: { given: JSON.stringify(given), ...(start ? { start: JSON.stringify(start) } : {}), ...props } });
	try {
		await test(page);
	} finally {
		await page.close();
	}
}

export const heard = (page: FixturePage) => page.attribute('.telar', 'data-heard');
export const says = (page: FixturePage) => page.raw.locator('.t-file > [role=status]').first().innerText();
export const list = (page: FixturePage) => page.raw.evaluate(() => (window as any).list());
/** The product changes one of its list. */
export const item = (page: FixturePage, place: number, next: object) => page.raw.evaluate(([place, next]) => (window as any).item(place, next), [place, next] as const);
export const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? (document.activeElement as HTMLInputElement).type ?? document.activeElement?.tagName);
