import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, openPiece } from './browser/harness';
import { boards } from './playground/manual/components';

afterAll(closeHarness);

const root = fileURLToPath(new URL('./playground/manual/pages/', import.meta.url));
/** A board with a page of documentation (`manual/docs/<board>.ts`) shows its demos there; the gallery of its pieces is in `?piece=`. */
const documented = (path: string) => existsSync(fileURLToPath(new URL(`./playground/manual/docs/${path.split('/').pop()}.ts`, import.meta.url)));
const galleries = boards.filter((one) => !documented(one.path));
/** What the page file of a board declares: the title and the sentence of its lead. */
const piecesDir = fileURLToPath(new URL('./playground/pieces/', import.meta.url));
interface PieceFacts {
	name: string;
	title: string;
	board: string;
	states: string[];
	checks: Record<string, string>;
	opens?: Record<string, string>;
}
/** What a piece file declares: it is an object literal, so it is read as one. */
const pieces: PieceFacts[] = readdirSync(piecesDir)
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => ({ name: file.replace('.svelte', ''), ...new Function(`return ${readFileSync(join(piecesDir, file), 'utf8').match(/export const piece = (\{[\s\S]*?\n\t\});/)![1]}`)() }));
const piecesOf = (board: string) => pieces.filter((piece) => piece.board === board).sort((a, b) => a.name.localeCompare(b.name));

/** What the page file of a board declares: the title and the sentence of its lead. */
const declared = (path: string) => {
	const source = readFileSync(join(root, `${path}.svelte`), 'utf8');
	return { title: source.match(/title: '([^']*)'/)![1], description: source.match(/description: '([^']*)'/)![1] };
};

describe('a component of the manual: its name, its board and its description', () => {
	it('shows, in every page of the components, the name, the board of the canvas and the description of the board', async () => {
		const page = await openManual('components/selection', { width: 1440, height: 900 });
		try {
			for (const one of boards) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, `doc=${one.path}`));
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 90000 });
				const { title, description } = declared(one.path);
				expect(await page.raw.textContent('h1'), one.path).toBe(title);
				expect(await page.raw.textContent('[data-board]'), one.path).toContain(one.board);
				expect(await page.raw.textContent('p[data-description]'), one.path).toBe(description);
				expect(await page.raw.locator('p', { hasText: 'se escribe pronto' }).count(), one.path).toBe(0);
			}
		} finally {
			await page.close();
		}
	}, 300000);

	it('draws the name, the board and the description in dark on a phone without going wider than the screen', async () => {
		const page = await openManual('components/footer', { width: 390, height: 844, theme: 'dark', touch: true });
		try {
			expect(await page.raw.textContent('[data-board]')).toContain('06b Footer');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			expect(await page.raw.locator('.telar').getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('a tab that opens the pages of the components one after another', () => {
	// Each address of the manual asks for the files it shows and no more: a tab that goes through many pages, one after the other, runs out of requests when each one asks for hundreds
	it('opens the 20 pages in the order of the canvas, and again in the opposite one, in the same tab, each ready', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		const failed: string[] = [];
		// A load the page still had running when the tab moves on is cancelled by the move (ERR_ABORTED in Chromium, cancelled in WebKit),
		// as the windows of the detail sheet are: that is the navigation, not a request the page could not make
		page.raw.on('requestfailed', (request) => {
			const why = request.failure()?.errorText ?? '';
			if (!/ERR_ABORTED|cancel/i.test(why)) failed.push(`${request.url()} ${why}`);
		});
		try {
			for (const one of [...boards, ...[...boards].reverse()]) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, `doc=${one.path}`));
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 30000 });
				expect(await page.raw.textContent('[data-board]'), one.path).toContain(one.board);
			}
			expect(failed).toEqual([]);
		} finally {
			await page.close();
		}
	}, 240000);

	it('asks for fewer than 100 files to draw a page, however many pieces and pages the manual has', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		let asked = 0;
		page.raw.on('request', () => asked++);
		try {
			await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, 'doc=components/feedback'));
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 30000 });
			expect(asked).toBeLessThan(100);
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the live states of a component, each with its label', () => {
	it('draws a section for every piece of the board, in order, with every state of its gallery under its label', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		try {
			for (const one of galleries) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, `doc=${one.path}`));
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 90000 });
				const expected = piecesOf(one.board);
				expect(await page.raw.$$eval('[data-piece]', (nodes) => nodes.map((node) => node.getAttribute('data-piece'))), one.board).toEqual(expected.map((piece) => piece.name));
				expect(await page.raw.$$eval('[data-piece] > h2', (nodes) => nodes.map((node) => node.textContent)), one.board).toEqual(expected.map((piece) => piece.title));
				for (const piece of expected) {
					const inside = page.raw.locator(`[data-piece="${piece.name}"]`);
					expect(await inside.locator('[data-state]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-state'))), piece.name).toEqual(piece.states);
					expect(await inside.locator('[data-state] > span:first-child').allTextContents(), piece.name).toEqual(piece.states);
				}
			}
		} finally {
			await page.close();
		}
	}, 240000);

	it('draws every state for real inside the page of its piece: its check holds inside its own state, and a layer opens with a real tap', async () => {
		const page = await openPiece('Button', { width: 390, height: 844, touch: true });
		// The harness gives its pages a camera; the state of the Scanner that is drawn here is the one without it, as in the gallery of the piece
		await page.raw.context().addInitScript(() => {
			navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('The person said no', 'NotAllowedError'));
		});
		try {
			for (const piece of pieces) {
				await page.raw.goto(page.raw.url().replace(/piece=[^&]*/, `piece=${piece.name}`));
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 90000 });
				expect(await page.raw.$$eval('[data-state]', (nodes) => nodes.map((node) => node.getAttribute('data-state'))), piece.name).toEqual(piece.states);
				for (const state of piece.states) {
					const inside = page.raw.locator(`[data-state="${state}"]`);
					const opener = piece.opens?.[state];
					// A state that is a window of its own width (an iframe) names the frame and, after `>>>`, what must exist inside it
					const [frame, within] = piece.checks[state].split(' >>> ');
					const found = within ? inside.frameLocator(frame).locator(within) : inside.locator(piece.checks[state]);
					if (within) await found.first().waitFor({ state: 'attached', timeout: 20000 });
					if (opener) {
						await inside.locator(opener).first().tap();
						await found.first().waitFor({ state: 'attached', timeout: 3000 });
					}
					expect(await found.count(), `${piece.name} · ${state}: ${piece.checks[state]}`).toBeGreaterThan(0);
					if (opener) {
						await page.raw.keyboard.press('Escape');
						await page.raw.waitForTimeout(450);
					}
				}
			}
		} finally {
			await page.close();
		}
	}, 900000);
});

describe('the theme of a component', () => {
	const background = (page: Awaited<ReturnType<typeof openManual>>, selector: string) => page.raw.locator(selector).first().evaluate((node) => getComputedStyle(node).backgroundColor);

	it('draws the states in the theme the person chooses with the button, and again in the other one', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900, theme: 'light' });
		try {
			const light = await background(page, '[data-piece="Button"] .t-btn');
			expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('light');
			await page.raw.getByRole('button', { name: 'Usar tema oscuro' }).click();
			expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('dark');
			const surface = (mode: string) => page.raw.evaluate(() => getComputedStyle(document.querySelector('[data-piece="Button"]')!).getPropertyValue('--surface').trim());
			const dark = await surface('dark');
			expect(dark).not.toBe('');
			await page.raw.getByRole('button', { name: 'Usar tema claro' }).click();
			expect(await surface('light')).not.toBe(dark);
			// The button's color travels with a transition: read it once it is at rest
			await page.raw.waitForFunction(() => document.getAnimations().every((one) => one.effect?.getTiming().iterations === Infinity || one.playState !== 'running'));
			expect(await background(page, '[data-piece="Button"] .t-btn')).toBe(light);
		} finally {
			await page.close();
		}
	}, 90000);

	it('gives the mode of the page to the windows of the Detail sheet and changes them with the button', async () => {
		const page = await openManual('components/detail-sheet', { width: 1440, height: 900, theme: 'light' });
		try {
			const frames = page.raw.locator('[data-piece="SidePanel"] iframe');
			const total = await frames.count();
			expect(total).toBeGreaterThan(0);
			const modes = async () => frames.evaluateAll((nodes) => nodes.map((node) => new URL((node as HTMLIFrameElement).src).searchParams.get('theme')));
			expect(await modes()).toEqual(Array(total).fill('light'));
			await page.raw.getByRole('button', { name: 'Usar tema oscuro' }).click();
			expect(await modes()).toEqual(Array(total).fill('dark'));
			// What the window draws is the fixture of that mode, not only its address
			const inside = page.raw.frameLocator('[data-piece="SidePanel"] iframe').first().locator('.telar');
			await inside.waitFor({ state: 'attached', timeout: 20000 });
			expect(await inside.getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('what each piece of a component says it is', () => {
	const readme = readFileSync(fileURLToPath(new URL('../../README.md', import.meta.url)), 'utf8');
	/** The first paragraph of prose of the section `### Name` of the README, or none when the piece has no section. */
	const said = (name: string): string | undefined => {
		const at = readme.indexOf(`\n### ${name}\n`);
		if (at < 0) return undefined;
		const body = readme.slice(at + 1).split('\n').slice(1).join('\n').split(/\n#{1,3} /)[0].replace(/```[\s\S]*?```/g, '');
		const first = body.split(/\n{2,}/).map((one) => one.trim()).find((one) => one && !/^Textos? del producto/.test(one));
		if (!first) return undefined;
		return first.length <= 240 ? first : first.slice(0, first.search(/\.(\s|$)/) + 1) || first;
	};

	it('reads the first paragraph of its section in the README, whole or up to its first full stop, and says nothing of the pieces that have none', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		let told = 0;
		try {
			for (const one of galleries) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, `doc=${one.path}`));
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 90000 });
				for (const piece of piecesOf(one.board)) {
					const text = page.raw.locator(`[data-piece="${piece.name}"] > p[data-piece-description]`);
					const expected = said(piece.name);
					if (expected === undefined) expect(await text.count(), `${piece.name} has no section in the README`).toBe(0);
					else {
						told++;
						expect((await text.textContent())!.replace(/\s+/g, ' ').trim(), piece.name).toBe(expected.replace(/`/g, '').replace(/\s+/g, ' '));
						expect((await text.textContent())!.length, piece.name).toBeLessThanOrEqual(Math.max(expected.length, 240));
					}
				}
			}
			// Every piece of a board that still shows its gallery and has a section in the README was told
			expect(told).toBe(galleries.flatMap((one) => piecesOf(one.board)).filter((piece) => said(piece.name) !== undefined).length);
			expect(told).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 300000);
});
