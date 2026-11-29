import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import { openPiece } from '../browser/harness';
import { captureName, type Folders } from './compare';
import { serveFonts } from './fonts';

const folder = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const folders: Folders = { approved: folder('./approved/'), differences: folder('./differences/') };

/** The window of a phone and the one of a desktop. A capture holds the whole page, however tall it is. */
const windows = [
	{ width: 390, height: 844, touch: true },
	{ width: 1280, height: 800, touch: false }
];

/** Every piece of the playground in the two modes at the two widths: the captures that have an approved one. */
export const captures = readdirSync(folder('../playground/pieces/'))
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => file.replace('.svelte', ''))
	.flatMap((piece) =>
		(['light', 'dark'] as const).flatMap((theme) =>
			windows.map((window) => ({ piece, theme, ...window, name: captureName(piece, theme, window.width) }))
		)
	);

export type Capture = (typeof captures)[number];

/**
 * Waits for the windows of a gallery, the iframes of the states that depend on the width of their window, to be at rest as
 * the page that holds them: mounted, with their layers in place and their families drawn. A window below the fold may get
 * no animation frame, so what waits in it asks by time and not by frame.
 */
async function windowsDrawn(page: Page): Promise<void> {
	for (const element of await page.locator('iframe').elementHandles()) {
		const frame = (await element.contentFrame())!;
		await frame.waitForSelector('html[data-ready="1"]', { state: 'attached' });
		await frame.waitForFunction(
			() => document.getAnimations().every((one) => one.effect?.getTiming().iterations === Infinity || one.playState !== 'running'),
			undefined,
			{ polling: 50 }
		);
		await frame.evaluate(() => document.fonts.ready.then(() => undefined));
	}
}

/** Draws a piece the way it is captured: in Chromium, at rest and with the families of the repo. */
export async function takeCapture({ piece, theme, width, height, touch }: Capture, prepare?: (page: Page) => Promise<void>): Promise<Buffer> {
	const missing: string[] = [];
	const page = await openPiece(piece, {
		engine: 'chromium',
		theme,
		width,
		height,
		touch,
		reducedMotion: true,
		prepare: async (raw) => {
			await serveFonts(raw, (url) => missing.push(url));
			await prepare?.(raw);
		}
	});
	try {
		await windowsDrawn(page.raw);
		await page.fontsDrawn();
		const capture = await page.raw.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
		if (missing.length) throw new Error(`The repo does not keep these font files: ${missing.join(', ')}`);
		return capture;
	} finally {
		await page.close();
	}
}
