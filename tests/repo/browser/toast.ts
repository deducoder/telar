import { openFixture, type Finger, type FixturePage } from './harness';

/** A phone with a toast on it and a clock of the page that only moves when the test says so. */
export async function phone(options: { undo?: string; tone?: string; reducedMotion?: boolean; theme?: 'light' | 'dark'; touch?: boolean; width?: number; tall?: boolean; keep?: boolean; frame?: boolean; sheet?: boolean } = {}) {
	const { undo, tone, tall, keep, frame, sheet, ...rest } = options;
	const page = await openFixture('ToastGestureFixture', { touch: true, width: 360, height: 640, ...rest, props: { ...(undo && { undo }), ...(tone && { tone }), ...(tall && { tall: '1' }), ...(keep && { keep: '1' }), ...(frame && { frame: '1' }), ...(sheet && { sheet: '1' }) } });
	await page.raw.clock.install({ time: 0 });
	await page.raw.clock.pauseAt(1000);
	// The browser hands a touch to the page with the next frame, which the page clock holds back: the page counts what it gets.
	await page.raw.evaluate(() => {
		const holder = window as unknown as { __moves: number };
		holder.__moves = 0;
		document.addEventListener('pointermove', () => holder.__moves++, true);
		(document.querySelector('#show') as HTMLElement).click();
	});
	await page.raw.waitForSelector('.t-toast');
	// The entry of the toast (150 ms of the document's own timeline) ends before anything is pressed.
	await settled(page);
	return page;
}

/** Waits for the animations of the toast that run on the document's own timeline, which the page clock does not move. */
export const settled = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-toast')!.getAnimations().length === 0, undefined, { polling: 50 });

/** Moves the finger and waits until the page has the move, so what is read next is what that move did. */
export async function slide(page: FixturePage, finger: Finger, to: { x: number; y: number }) {
	const before = await page.raw.evaluate(() => (window as unknown as { __moves: number }).__moves);
	await finger.move(to);
	await page.raw.waitForFunction((count) => (window as unknown as { __moves: number }).__moves > count, before, { polling: 20 });
}

export const log = (page: FixturePage) => page.raw.evaluate(() => (window as unknown as { __toast: { dismissed: number[]; undone: number } }).__toast);
export const center = async (page: FixturePage, selector = '.t-toast > span') => {
	const box = await page.rect(selector);
	return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
export const held = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('.t-toast')!.classList.contains('is-held'));

export const top = async (page: FixturePage) => (await page.rect('.t-toast')).top;
