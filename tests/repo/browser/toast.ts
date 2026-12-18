import { openFixture, type Finger, type FixturePage } from './harness';

/** A phone with a toast on it and a clock of the page that only moves when the test says so. */
export async function phone(options: { tone?: string; reducedMotion?: boolean; theme?: 'light' | 'dark'; touch?: boolean; width?: number; tall?: boolean; keep?: boolean; frame?: boolean; sheet?: boolean; entering?: boolean; bare?: boolean } = {}) {
	const { tone, tall, keep, frame, sheet, entering, bare, ...rest } = options;
	const page = await openFixture('ToastGestureFixture', { touch: true, width: 360, height: 640, ...rest, props: { ...(tone && { tone }), ...(tall && { tall: '1' }), ...(keep && { keep: '1' }), ...(frame && { frame: '1' }), ...(sheet && { sheet: '1' }) } });
	await page.raw.clock.install({ time: 0 });
	await page.raw.clock.pauseAt(1000);
	// The browser hands a touch to the page with the next frame, which the page clock holds back: the page counts what it gets.
	// `bare`: the tokens of motion of Telar are not there, as on a page whose styles have not loaded yet.
	if (bare) {
		await page.raw.evaluate(() => {
			const telar = document.querySelector('.telar') as HTMLElement;
			for (const name of ['--ease-out', '--ease-in', '--ease-exit', '--spring', '--motion-fast', '--motion-base', '--motion-exit', '--motion-slide']) telar.style.setProperty(name, 'initial');
		});
	}
	await page.raw.evaluate(() => {
		const holder = window as unknown as { __moves: number };
		holder.__moves = 0;
		document.addEventListener('pointermove', () => holder.__moves++, true);
		(document.querySelector('#show') as HTMLElement).click();
	});
	await page.raw.waitForSelector('.t-toast');
	// The entry of the toast (on the document's own timeline) ends before anything is pressed, unless the test looks at it.
	if (!entering) await settled(page);
	return page;
}

/** Waits for the animations of the toast that run on the document's own timeline, which the page clock does not move. */
export const settled = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-toast')!.getAnimations({ subtree: true }).length === 0, undefined, { polling: 50 });

/** Moves the finger and waits until the page has the move, so what is read next is what that move did. */
export async function slide(page: FixturePage, finger: Finger, to: { x: number; y: number }) {
	const before = await page.raw.evaluate(() => (window as unknown as { __moves: number }).__moves);
	await finger.move(to);
	await page.raw.waitForFunction((count) => (window as unknown as { __moves: number }).__moves > count, before, { polling: 20 });
}

export const log = (page: FixturePage) => page.raw.evaluate(() => (window as unknown as { __toast: { dismissed: number[] } }).__toast);
export const center = async (page: FixturePage, selector = '.t-toast > span') => {
	const box = await page.rect(selector);
	return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
export const held = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('.t-toast')!.classList.contains('is-held'));

/** Where the top of the box of the toast is on the screen, its scale aside: a toast shrinks around its center while it is swiped. */
export const top = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const toast = document.querySelector<HTMLElement>('.t-toast')!;
		const box = toast.getBoundingClientRect();
		return box.top + box.height / 2 - toast.offsetHeight / 2;
	});
