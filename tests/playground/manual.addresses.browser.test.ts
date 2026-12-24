import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

// The 22 pages of Components that existed before the six families, by the address they had and the title they show now
const BEFORE: [string, string][] = [
	['buttons', 'Buttons'], ['selection', 'Selection'], ['inputs', 'Inputs'], ['lists', 'Lists'], ['line-items', 'Line items'], ['disclosure', 'Disclosure'],
	['locked-row', 'Locked row'], ['surfaces', 'Cards'], ['photo-cards', 'Photo cards'], ['images', 'Images'], ['code-display', 'Code display'], ['tracker', 'Tracker compact'],
	['sheets', 'Sheets'], ['detail-sheet', 'Detail sheet'], ['toast', 'Toast'], ['feedback', 'Feedback'], ['scanner', 'Scanner'], ['navigation', 'Navigation'], ['steps', 'Steps'],
	['footer', 'Footer'], ['desktop', 'Desktop'], ['on-this-page', 'On this page'], ['command-palette', 'Command palette']
];

describe('the address of a page of Components that existed before the six families', () => {
	it('opens that page, even where its family changed, and the address of Surfaces leads to Cards', async () => {
		for (const [path, title] of BEFORE) {
			const page = await openManual(`components/${path}`, { width: 1440, height: 900 });
			try {
				expect(await page.raw.textContent('h1'), path).toBe(title);
			} finally {
				await page.close();
			}
		}
	}, 180000);
});
