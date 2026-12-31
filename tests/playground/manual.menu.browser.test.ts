import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage, behaviorThemes } from '../browser/harness';

afterAll(closeHarness);

// The menu of the manual, in the sheet of a phone and beside the page of a desktop: the names of its two sections stay, and their groups
// fold, one open at a time
const places = {
	phone: { width: 390, height: 844, touch: true },
	desktop: { width: 1440, height: 900, touch: false }
} as const;
type Place = keyof typeof places;

/** The groups of each section, in their order, and the pages of each one. */
const wanted: Record<string, [string, string[]][]> = {
	Components: [
		['Acciones y entrada', ['Buttons', 'Icon button', 'Copy button', 'Action bar', 'Link', 'Selection', 'Choice', 'Select', 'Checkbox', 'Switch', 'Field', 'DatePicker', 'TimePicker', 'RangeField', 'Slider', 'Autocomplete', 'Chip', 'File upload', 'Inputs']],
		['Contenido', ['Lists', 'Table', 'Line items', 'Locked row', 'Page dots', 'Images', 'Avatar', 'Badges', 'Time left', 'QR code', 'Figures', 'Meter']],
		['Avisos', ['Toast', 'Feedback', 'Progress', 'Skeleton', 'Tooltip']],
		['Superficies', ['Cards', 'Menus', 'Popover', 'Dialog', 'Sheets', 'Side panel', 'Disclosure', 'Command palette']],
		['Navegación', ['Navigation', 'App bar', 'Tab screen', 'Steps', 'Pagination', 'Tabs', 'Breadcrumbs', 'On this page']],
		['Estructura', ['Divider', 'Desktop', 'Footer']]
	],
	Foundations: [
		['Color', ['Brand palette', 'UI neutrals', 'Color roles', 'Accent palette']],
		['Tipografía', ['Typography', 'Type scale']],
		['Forma y movimiento', ['Space', 'Layout', 'Radius', 'Motion', 'Iconography', 'States', 'Statuses']],
		['Pantallas y accesibilidad', ['Accessibility', 'Screens and order', 'Screen flows', 'Desktop screens', 'Detail sheet']],
		['Contrato', ['Public API', 'Changes', 'Testing', 'Migration']]
	]
};
const groups = Object.values(wanted).flat();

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

/** Every fold and the entrance of the sheet are over; the live examples of the page (the figures of Motion) go on moving under it. */
const still = (page: FixturePage) =>
	page.raw.waitForFunction((menu) => document.querySelector(menu) !== null && document.getAnimations().every((one) => ((one.effect as KeyframeEffect).target as Element | null)?.closest('main') !== null), menu);

const row = (page: FixturePage, group: string) => page.raw.locator(`${menu} button.t-contents-head`, { hasText: group });

/** The groups that are open. */
const open = (page: FixturePage) =>
	page.raw.locator(`${menu} button.t-contents-head[aria-expanded="true"]`).evaluateAll((all) => all.map((one) => one.textContent!.trim()));

/** The links a person sees, by what they say. */
const seen = (page: FixturePage) =>
	page.raw.locator(`${menu} a`).evaluateAll((all) => all.filter((one) => one.checkVisibility()).map((one) => one.textContent!.trim()));

async function press(page: FixturePage, place: Place, group: string): Promise<void> {
	if (place === 'phone') await row(page, group).tap();
	else await row(page, group).click();
	await still(page);
}

for (const place of ['phone', 'desktop'] as const) {
	describe(`the groups of the menu of the manual on a ${place}`, () => {
		it('go under the fixed name of their section, with no count, and each one opens its pages and closes the one before', async () => {
			const page = await openMenu('start', place);
			try {
				const read = await page.raw.locator(menu).evaluate((nav) =>
					[...nav.querySelectorAll('[role="group"]')].map((section) => [section.querySelector('.t-contents-group')!.textContent!.trim(), [...section.querySelectorAll('button')].map((one) => one.textContent!.trim())])
				);
				expect(Object.fromEntries(read as [string, string[]][])).toEqual(Object.fromEntries(Object.entries(wanted).map(([section, all]) => [section, all.map(([group]) => group)])));
				for (const [group, pages] of groups) {
					await press(page, place, group);
					expect(await open(page)).toEqual([group]);
					expect(await seen(page), group).toEqual(['Start', ...pages]);
				}
				const last = groups.at(-1)![0];
				await press(page, place, last);
				expect(await open(page)).toEqual([]);
			} finally {
				await page.close();
			}
		}, 90000);

		it('opens only the one of the page, and none on Start', async () => {
			for (const [path, group] of [['foundations/motion', ['Forma y movimiento']], ['components/selection', ['Acciones y entrada']], ['start', []]] as const) {
				const page = await openMenu(path, place);
				try {
					expect(await open(page), path).toEqual(group);
				} finally {
					await page.close();
				}
			}
		}, 60000);

		it('stay in view with a press after the longest one was read to its end, and nothing goes out at a side', async () => {
			const page = await openMenu('components/inputs', place, { height: 568 });
			try {
				for (const group of ['Contenido', 'Contrato', 'Acciones y entrada', 'Color']) {
					await press(page, place, group);
					const [box, sideways] = await row(page, group).evaluate((one) => {
						let scroller = one.parentElement!;
						while (!/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement!;
						const own = one.getBoundingClientRect();
						const around = scroller.getBoundingClientRect();
						return [{ above: own.top - around.top, below: Math.min(around.bottom, innerHeight) - own.bottom }, scroller.scrollWidth - scroller.clientWidth] as const;
					});
					expect(box.above, group).toBeGreaterThanOrEqual(-0.5);
					expect(box.below, group).toBeGreaterThanOrEqual(-0.5);
					expect(sideways, group).toBe(0);
				}
			} finally {
				await page.close();
			}
		}, 60000);

		it(`has rows of ${place === 'phone' ? '44 or more, for a finger' : '36, for a pointer'}`, async () => {
			const page = await openMenu('foundations/screens-and-order', place);
			try {
				const heights = await page.raw.locator(`${menu} :is(a, button)`).evaluateAll((all) => all.filter((one) => one.checkVisibility()).map((one) => Math.round(one.getBoundingClientRect().height)));
				expect(new Set(heights)).toEqual(new Set([place === 'phone' ? 44 : 36]));
			} finally {
				await page.close();
			}
		}, 60000);
	});
}

describe('the sheet of the menu, opened again', () => {
	it('opens on the group of the page, whatever was left open', async () => {
		const page = await openMenu('components/selection', 'phone');
		try {
			await press(page, 'phone', 'Contrato');
			await page.raw.locator('.t-sheet button[aria-label="Cerrar"]').tap();
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			await page.raw.locator('button[aria-label="Menú"]').tap();
			await still(page);
			expect(await open(page)).toEqual(['Acciones y entrada']);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the menu with nothing drawn as a box', () => {
	for (const theme of behaviorThemes) {
		it(`leaves every row and page that is not the open one on the ground of the page (${theme})`, async () => {
			const page = await openMenu('foundations/changes', 'desktop', { theme });
			try {
				// The pointer is out of the menu: the veil of a row under it is not a box
				await page.raw.mouse.move(1000, 400);
				const boxed = await page.raw.locator(`${menu} :is(a, button)`).evaluateAll((all) =>
					all.filter((one) => one.checkVisibility() && (getComputedStyle(one).backgroundColor !== 'rgba(0, 0, 0, 0)' || getComputedStyle(one).boxShadow !== 'none')).map((one) => one.textContent!.trim())
				);
				expect(boxed).toEqual(['Changes']);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});
