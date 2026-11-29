import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from 'playwright';
import { chromiumSwitches, openPiece } from '../browser/harness';
import { captureName, type Folders } from './compare';
import { serveFonts } from './fonts';

// A capture is compared to the pixel, so Chromium draws it whole each time and with the same code on every processor.
// Without these, the smoothed round corners of a box with a transform came out different a few times in a hundred
chromiumSwitches.push('--disable-partial-raster', '--disable-skia-runtime-opts');

const folder = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const folders: Folders = { approved: folder('./approved/'), differences: folder('./differences/') };

/** The window of a phone and the one of a desktop. A capture holds the whole page, however tall it is. */
const windows = [
	{ width: 390, height: 844, touch: true },
	{ width: 1280, height: 800, touch: false }
];

/** What a gallery says of the states that are only seen after a tap: what is tapped, and what must then be there. */
interface Gallery {
	checks: Record<string, string>;
	opens?: Record<string, string>;
	/** What a state shows instead of its check in a window of 1024 px or more, for a piece that opens as another layer there. */
	wideChecks?: Record<string, string>;
}
const galleries = import.meta.glob<Gallery>('../playground/pieces/*.svelte', { eager: true, import: 'piece' });

interface Opened {
	state: string;
	/** What is tapped inside the state, and what is inside it once it is open. */
	opener: string;
	shown: string;
}

/**
 * Every piece of the playground, as its gallery is drawn and with each state it opens with a tap, in the two modes at the
 * two widths: the captures that have an approved one.
 */
export const captures = readdirSync(folder('../playground/pieces/'))
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => file.replace('.svelte', ''))
	.flatMap((piece) => {
		const { checks, opens = {}, wideChecks = {} } = galleries[`../playground/pieces/${piece}.svelte`];
		const states: (Opened | undefined)[] = [undefined, ...Object.entries(opens).map(([state, opener]) => ({ state, opener, shown: checks[state] }))];
		return states.flatMap((opened) =>
			(['light', 'dark'] as const).flatMap((theme) =>
				windows.map((window) => ({
					piece,
					theme,
					...window,
					opens: opened && { ...opened, shown: (window.width >= 1024 && wideChecks[opened.state]) || opened.shown },
					name: captureName(piece, theme, window.width, opened?.state)
				}))
			)
		);
	});

export type Capture = (typeof captures)[number];

/** Waits for the animations that end, those of a layer that enters among them. */
const atRest = () => document.getAnimations().every((one) => one.effect?.getTiming().iterations === Infinity || one.playState !== 'running');

/**
 * Waits for the windows of a gallery, the iframes of the states that depend on the width of their window, to be at rest as
 * the page that holds them: mounted, with their layers in place and their families drawn. A window below the fold may get
 * no animation frame, so what waits in it asks by time and not by frame.
 */
async function windowsDrawn(page: Page): Promise<void> {
	for (const element of await page.locator('iframe').elementHandles()) {
		const frame = (await element.contentFrame())!;
		await frame.waitForSelector('html[data-ready="1"]', { state: 'attached' });
		await frame.waitForFunction(atRest, undefined, { polling: 50 });
		await frame.evaluate(() => document.fonts.ready.then(() => undefined));
	}
}

/** Taps what opens a state, as a person would, and waits for what it opens. */
async function open(page: Page, { state, opener, shown }: Opened): Promise<void> {
	const inside = page.locator(`[data-state="${state}"]`);
	// What a tap shows for a moment, as the "Copied" of CodeBlock, stays until the photo: from here no wait of a second or
	// more ends, so a slow machine captures the same as a fast one
	await page.evaluate(() => {
		const wait = window.setTimeout.bind(window);
		window.setTimeout = ((run: TimerHandler, delay = 0, ...rest: unknown[]) => (delay >= 1000 ? 0 : wait(run, delay, ...rest))) as typeof window.setTimeout;
	});
	await inside.locator(opener).first().click();
	await inside.locator(shown).first().waitFor({ state: 'attached' });
	// The pointer leaves what it tapped, so nothing is captured as hovered by chance
	await page.mouse.move(0, 0);
	await page.waitForFunction(atRest);
}

/** Draws a piece the way it is captured: in Chromium, at rest and with the families of the repo. */
export async function takeCapture({ piece, theme, width, height, touch, opens }: Capture, prepare?: (page: Page) => Promise<void>): Promise<Buffer> {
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
			// The harness gives the page a camera; the state of the Scanner that a gallery opens is the one without it
			if (opens) await raw.addInitScript(() => (MediaDevices.prototype.getUserMedia = () => Promise.reject(new DOMException('No camera', 'NotAllowedError'))));
			await prepare?.(raw);
		}
	});
	try {
		await windowsDrawn(page.raw);
		if (opens) await open(page.raw, opens);
		await page.fontsDrawn();
		// A layer covers the window and not the page, so an open state is captured as the window shows it
		const capture = await page.raw.screenshot({ fullPage: !opens, animations: 'disabled', caret: 'hide' });
		if (missing.length) throw new Error(`The repo does not keep these fonts: ${missing.join(', ')}`);
		return capture;
	} finally {
		await page.close();
	}
}
