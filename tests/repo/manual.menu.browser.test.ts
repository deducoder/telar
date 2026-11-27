import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from './browser/harness';

afterAll(closeHarness);

// The menu of the manual, in the sheet of a phone and beside the page of a desktop: two sections that fold, one open at a time
const places = {
	phone: { width: 390, height: 844, touch: true },
	desktop: { width: 1440, height: 900, touch: false }
} as const;
type Place = keyof typeof places;
type Section = 'Foundations' | 'Components';

const menu = 'nav[aria-label="Documentación"]';

/** The page `path` in `place`, with its menu on the screen: on a phone its sheet is opened with a tap. */
async function openMenu(path: string, place: Place, options: Parameters<typeof openManual>[1] = {}): Promise<FixturePage> {
	const page = await openManual(path, { ...places[place], ...options });
	if (place === 'phone') {
		await page.raw.locator('button[aria-label="Menú"]').tap();
		await still(page);
	}
	return page;
}

/** Every fold and the entrance of the sheet are over. */
const still = (page: FixturePage) => page.raw.waitForFunction((menu) => document.querySelector(menu) !== null && document.getAnimations().length === 0, menu);

const header = (page: FixturePage, section: Section) => page.raw.locator(`${menu} button.t-disc`, { hasText: section });

/** What each header says and whether its section is open. */
const headers = (page: FixturePage) =>
	page.raw.locator(`${menu} button.t-disc`).evaluateAll((all) => all.map((one) => [one.textContent!.replace(/\s+/g, ' ').trim(), one.getAttribute('aria-expanded') === 'true']));

/** The links a person sees, by what they say. */
const seen = (page: FixturePage) =>
	page.raw.locator(`${menu} a`).evaluateAll((all) => all.filter((one) => one.checkVisibility()).map((one) => one.textContent!.trim()));

async function press(page: FixturePage, place: Place, section: Section): Promise<void> {
	if (place === 'phone') await header(page, section).tap();
	else await header(page, section).click();
	await still(page);
}

for (const place of ['phone', 'desktop'] as const) {
	describe(`the folding sections of the menu of the manual on a ${place}`, () => {
		it('says Foundations and Components with how many pages each has, and only the section of the page is open', async () => {
			for (const [path, open] of [['foundations/motion', 'Foundations'], ['components/selection', 'Components']] as const) {
				const page = await openMenu(path, place);
				try {
					expect(await headers(page), path).toEqual([['Foundations 15', open === 'Foundations'], ['Components 20', open === 'Components']]);
					const links = await seen(page);
					expect(links[0], path).toBe('Start');
					expect(links.length, path).toBe(1 + (open === 'Foundations' ? 15 : 20));
					expect(links, path).toContain(open === 'Foundations' ? 'Motion' : 'Selection');
				} finally {
					await page.close();
				}
			}
		}, 60000);

		it('has Foundations open on the page Start, with Start as a link above the sections', async () => {
			const page = await openMenu('start', place);
			try {
				expect(await headers(page)).toEqual([['Foundations 15', true], ['Components 20', false]]);
				const start = page.raw.locator(`${menu} > a`).first();
				expect(await start.textContent()).toBe('Start');
				expect(await start.getAttribute('aria-current')).toBe('page');
				expect((await start.boundingBox())!.y).toBeLessThan((await header(page, 'Foundations').boundingBox())!.y);
			} finally {
				await page.close();
			}
		}, 60000);

		it('opens a closed section with a press and closes the other, and closes the open one with another press', async () => {
			const page = await openMenu('start', place);
			try {
				await press(page, place, 'Components');
				expect(await headers(page)).toEqual([['Foundations 15', false], ['Components 20', true]]);
				let links = await seen(page);
				expect(links).toContain('Buttons');
				expect(links).not.toContain('Motion');
				await press(page, place, 'Foundations');
				expect(await headers(page)).toEqual([['Foundations 15', true], ['Components 20', false]]);
				links = await seen(page);
				expect(links).toContain('Motion');
				expect(links).not.toContain('Buttons');
				await press(page, place, 'Foundations');
				expect(await headers(page)).toEqual([['Foundations 15', false], ['Components 20', false]]);
				expect(await seen(page)).toEqual(['Start']);
			} finally {
				await page.close();
			}
		}, 60000);
	});
}

describe('the sheet of the menu, opened again', () => {
	it('opens on the section of the page, whatever was left open', async () => {
		const page = await openMenu('components/selection', 'phone');
		try {
			await press(page, 'phone', 'Foundations');
			await page.raw.locator('.t-sheet button[aria-label="Cerrar"]').tap();
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await still(page);
			expect(await headers(page)).toEqual([['Foundations 15', false], ['Components 20', true]]);
		} finally {
			await page.close();
		}
	}, 60000);
});
