import type { Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture } from '../browser/harness';
import { captures, takeCapture } from './captures';

afterAll(closeHarness);

/** The captures are of Chromium in any run: a run with another engine would only take the same ones again. */
const inChromium = describe.runIf(currentEngine() === 'chromium');

/** Paints red what `selector` finds, in the pages whose address holds `address`. */
const paintRed =
	(selector: string, address = '') =>
	(page: Page) =>
		page.addInitScript(
			([selector, address]) => {
				if (!location.search.includes(address)) return;
				addEventListener('DOMContentLoaded', () => {
					const style = document.createElement('style');
					style.textContent = `${selector} { background: red !important }`;
					document.body.append(style);
				});
			},
			[selector, address]
		);

/** The layers of SidePanel, only in the pages its windows load: the page of the gallery draws none of them. */
const repaintInside = paintRed('.t-sidepanel, .t-dialog', 'fixture=SidePanelPiece');

inChromium('a capture of a piece whose states are windows of their own', () => {
	const capture = captures.find((one) => one.name === 'SidePanel.light.390.png')!;

	it('holds what each window draws: a change inside them changes it', async () => {
		const [drawn, repainted] = [await takeCapture(capture), await takeCapture(capture, repaintInside)];
		expect(repainted.equals(drawn)).toBe(false);
	}, 120000);

	it('is the same in every run', async () => {
		const first = await takeCapture(capture);
		for (let run = 0; run < 4; run++) expect((await takeCapture(capture)).equals(first), `run ${run + 2}`).toBe(true);
	}, 120000);
});

/** An open sheet. Nothing of a gallery draws one until a state is opened. */
const repaintSheet = paintRed('.t-sheet');

inChromium('the states a gallery opens with a tap', () => {
	/** Each state a gallery names in `opens`: what a person only sees after a tap. */
	const opened = [
		['Choice', 'many-options-open'],
		['CodeBlock', 'copied'],
		['CommandPalette', 'open'],
		['CopyButton', 'copied'],
		['CopyButton', 'icon-only-copied'],
		['CopyButton', 'not-copied'],
		['Dialog', 'confirmation'],
		['Dialog', 'stacked'],
		['Dialog', 'one-answer'],
		['Dialog', 'long-message'],
		['Dialog', 'task'],
		['Dialog', 'long-task'],
		['Dialog', 'question'],
		['Dialog', 'wide-detail'],
		['Menu', 'with-actions'],
		['Menu', 'disabled-option-with-reason'],
		['Menu', 'with-danger-and-separator'],
		['OnThisPage', 'row'],
		['Popover', 'with-settings'],
		['Popover', 'with-a-head-and-a-foot'],
		['Popover', 'at-the-top-and-at-the-start'],
		['Popover', 'from-a-row'],
		['Sheet', 'half-sheet'],
		['Sheet', 'full-screen'],
		['Sheet', 'section'],
		['Sheet', 'switches-only'],
		['Sheet', 'delete-at-the-end'],
		['Sheet', 'delete-disabled-with-its-reason'],
		['Sheet', 'task'],
		['Sheet', 'long-task'],
		['Sheet', 'list-of-actions']
	];

	it('each have a capture of their own, in both modes at both widths', () => {
		const names = captures.map((capture) => capture.name);
		for (const [piece, state] of opened)
			for (const end of ['light.390', 'light.1280', 'dark.390', 'dark.1280']) expect(names).toContain(`${piece}.${state}.${end}.png`);
		expect(captures.filter((capture) => capture.opens)).toHaveLength(opened.length * 4);
	});

	it.each([['Choice', 'many-options-open'], ['OnThisPage', 'row']])('are captured as each width draws them: what %s opens is a sheet on a phone and a dialog on a desktop', async (piece, state) => {
		for (const [width, layer] of [[390, 'sheet'], [1280, 'dialog']] as const) {
			let drawn: string[] = [];
			await takeCapture(captures.find((one) => one.name === `${piece}.${state}.light.${width}.png`)!, async (page) => {
				const photograph = page.screenshot.bind(page);
				page.screenshot = async (options) => {
					drawn = await page.evaluate(() => ['sheet', 'dialog'].filter((one) => document.querySelector(`.t-${one}`)));
					return photograph(options);
				};
			});
			expect(drawn, `${width}`).toEqual([layer]);
		}
	}, 120000);

	it('are captured as they opened, however long the photo takes: what a timer would take away stays', async () => {
		const capture = captures.find((one) => one.name === 'CodeBlock.copied.light.1280.png')!;
		/** A slow machine: the photo is taken after the two seconds that CodeBlock says it copied, by the clock of the page. */
		const slow = async (page: Page) => {
			await page.clock.install();
			const photograph = page.screenshot.bind(page);
			page.screenshot = async (options) => {
				await page.clock.runFor(2500);
				return photograph(options);
			};
		};
		const [quick, late] = [await takeCapture(capture), await takeCapture(capture, slow)];
		expect(late.equals(quick)).toBe(true);
	}, 120000);

	it('are captured open: a change in the drawing of the layer changes their capture', async () => {
		const capture = captures.find((one) => one.name === 'Sheet.half-sheet.dark.390.png')!;
		const [drawn, repainted] = [await takeCapture(capture), await takeCapture(capture, repaintSheet)];
		expect(repainted.equals(drawn)).toBe(false);
	}, 120000);
});

describe('the windows of SidePanel', () => {
	it('write the content of the panel in the family of Telar and the color of the text, in a page with a letter of its own', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await openFixture('SidePanelPiece', { theme, width: 1024, height: 520 });
			try {
				const content = await page.style('.t-sidepanel p', ['fontFamily', 'color']);
				expect(content.fontFamily, theme).toContain('IBM Plex Sans');
				expect(content.color, theme).toBe((await page.style('.telar', ['color'])).color);
			} finally {
				await page.close();
			}
		}
	}, 60000);
});
