import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { renamedSections } from './manual/routes';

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

// A section that changed its name keeps the address it had: it was given out, in a link or a bookmark
describe('the addresses of the examples that Screen flows drew', () => {
	it('open the page at the section that keeps their rules, under its address', async () => {
		const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
		try {
			const moved = Object.entries(renamedSections['foundations/screen-flows']);
			expect(moved.length).toBe(12);
			for (const [old, now] of moved) {
				const url = new URL(page.raw.url());
				url.search = '?doc=foundations/screen-flows';
				url.hash = old;
				await page.raw.goto('about:blank');
				await page.raw.goto(url.href);
				await page.raw.waitForFunction((hash) => {
					const heading = document.getElementById(hash.slice(1));
					return location.hash === hash && heading?.matches('h2') && heading.getBoundingClientRect().top >= 0 && heading.getBoundingClientRect().bottom <= innerHeight;
				}, now, { timeout: 10000 });
			}
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the address of the motion family that was called Ya está', () => {
	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		it(`opens the page at that family, under the address it has now, on ${name}`, async () => {
			const page = await openManual('start', { ...size, reducedMotion: true });
			const arrived = () =>
				page.raw.waitForFunction(() => {
					const box = document.getElementById('en-su-lugar')?.getBoundingClientRect();
					return location.hash === '#en-su-lugar' && box && box.top >= 0 && box.top < 200;
				}, undefined, { timeout: 10000 });
			try {
				const url = new URL(page.raw.url());
				url.searchParams.set('doc', 'foundations/motion');
				url.hash = 'ya-esta';
				await page.raw.goto(url.href);
				await arrived();
				// Also written in the address of the page that is already open
				await page.raw.evaluate(() => scrollTo(0, 0));
				await page.raw.evaluate(() => (location.hash = 'ya-esta'));
				await arrived();
			} finally {
				await page.close();
			}
		}, 90000);
	}
});
