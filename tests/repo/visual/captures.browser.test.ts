import type { Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness } from '../browser/harness';
import { captures, takeCapture } from './captures';

afterAll(closeHarness);

/** Paints the layers of SidePanel red, only in the pages its windows load: the page of the gallery draws none of them. */
const repaintInside = (page: Page) =>
	page.addInitScript(() => {
		if (!location.search.includes('fixture=SidePanelPiece')) return;
		addEventListener('DOMContentLoaded', () => {
			const style = document.createElement('style');
			style.textContent = '.t-sidepanel, .t-sheet, .t-dialog { background: red !important }';
			document.body.append(style);
		});
	});

describe('a capture of a piece whose states are windows of their own', () => {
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
