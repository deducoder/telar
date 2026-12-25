import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage, behaviorThemes } from '../browser/harness';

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

/** Every fold and the entrance of the sheet are over; the live examples of the page (the figures of Motion) go on moving under it. */
const still = (page: FixturePage) =>
	page.raw.waitForFunction((menu) => document.querySelector(menu) !== null && document.getAnimations().every((one) => ((one.effect as KeyframeEffect).target as Element | null)?.closest('main') !== null), menu);

const header = (page: FixturePage, section: Section) => page.raw.locator(`${menu} button.t-contents-head`, { hasText: section });

/** What each header says and whether its section is open. */
const headers = (page: FixturePage) =>
	page.raw.locator(`${menu} button.t-contents-head`).evaluateAll((all) => all.map((one) => [one.textContent!.replace(/\s+/g, ' ').trim(), one.getAttribute('aria-expanded') === 'true']));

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
					expect(await headers(page), path).toEqual([['Foundations 20', open === 'Foundations'], ['Components 44', open === 'Components']]);
					const links = await seen(page);
					expect(links[0], path).toBe('Start');
					expect(links.length, path).toBe(1 + (open === 'Foundations' ? 20 : 44));
					expect(links, path).toContain(open === 'Foundations' ? 'Motion' : 'Selection');
				} finally {
					await page.close();
				}
			}
		}, 60000);

		it('has Foundations open on the page Start, with Start as a link above the sections', async () => {
			const page = await openMenu('start', place);
			try {
				expect(await headers(page)).toEqual([['Foundations 20', true], ['Components 44', false]]);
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
				expect(await headers(page)).toEqual([['Foundations 20', false], ['Components 44', true]]);
				let links = await seen(page);
				expect(links).toContain('Buttons');
				expect(links).not.toContain('Motion');
				await press(page, place, 'Foundations');
				expect(await headers(page)).toEqual([['Foundations 20', true], ['Components 44', false]]);
				links = await seen(page);
				expect(links).toContain('Motion');
				expect(links).not.toContain('Buttons');
				await press(page, place, 'Foundations');
				expect(await headers(page)).toEqual([['Foundations 20', false], ['Components 44', false]]);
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
			expect(await headers(page)).toEqual([['Foundations 20', false], ['Components 44', true]]);
		} finally {
			await page.close();
		}
	}, 60000);
});

/** How much of what scrolls, at its right, the headers leave to the scrollbar. */
const BAR = 8;

/**
 * The menu is scrolled from end to end by `step` and, at every stop, both headers are looked at: each whole inside what scrolls and on
 * the screen, as wide as the list, which has no box, and nothing drawn over any part of it; no link passes it at a side, and none
 * reaches the strip of the scrollbar, at the right of what scrolls. What it returns is what fails (nothing, if all is well) and where the headers were at the
 * first and at the last stop, counted from the top and the bottom of the box.
 */
const walk = (page: FixturePage, step = 24) =>
	page.raw.evaluate(
		async ({ menu, step, strip }) => {
			const nav = document.querySelector<HTMLElement>(menu)!;
			let box: HTMLElement = nav;
			while (!/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement!;
			const heads = [...nav.querySelectorAll<HTMLElement>('button.t-contents-head')];
			const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
			const end = box.scrollHeight - box.clientHeight;
			const wrong: string[] = [];
			const stops: number[][] = [];
			for (let at = 0; ; at = Math.min(end, at + step)) {
				box.scrollTop = at;
				await frame();
				const around = box.getBoundingClientRect();
				const bottom = Math.min(around.bottom, innerHeight);
				const places = heads.map((head) => head.getBoundingClientRect());
				// Where what scrolls ends at the right: an iPhone draws its scrollbar over the last points before it
				const edge = around.left + box.clientLeft + box.clientWidth;
				heads.forEach((head, index) => {
					const own = places[index];
					const name = head.textContent!.replace(/\s+/g, ' ').trim();
					if (own.top < around.top - 0.5 || own.bottom > bottom + 0.5) wrong.push(`${at}: ${name} is out of view (${own.top} to ${own.bottom} of ${around.top} to ${bottom})`);
					if (own.right > edge - strip + 0.5) wrong.push(`${at}: ${name} reaches the strip of the scrollbar (${own.right} of ${edge})`);
					// A link that passed the header at either side would show beside it
					const beside = [...nav.querySelectorAll('a')].find((link) => link.checkVisibility() && (link.getBoundingClientRect().right > own.right + 0.5 || link.getBoundingClientRect().left < own.left - 0.5));
					if (beside) wrong.push(`${at}: ${beside.textContent?.trim()} passes ${name} at a side`);
					// The list has no box: from its left side to its right one, which is short of the strip, the header is all there is
					const list = nav.getBoundingClientRect();
					if (own.left > list.left + 0.5 || own.right < list.right - 0.5) wrong.push(`${at}: ${name} is narrower than the list`);
					for (const x of [list.left + 1, list.left + list.width / 2, list.right - 1]) {
						for (const y of [own.top + 1, own.top + own.height / 2, own.bottom - 1]) {
							const corner = (x < around.left + 24 || x > around.right - 24) && (y < around.top + 24 || y > around.bottom - 24);
							if (corner && parseFloat(getComputedStyle(box).borderTopLeftRadius) > 0) continue;
							const hit = document.elementFromPoint(x, y);
							if (hit !== head && !head.contains(hit)) wrong.push(`${at}: at ${Math.round(x)},${Math.round(y)} of ${name} is ${hit?.tagName} ${hit?.textContent?.trim().slice(0, 20)}`);
						}
					}
				});
				stops.push([places[0].top - around.top, places[1].top - places[0].bottom, bottom - places[1].bottom]);
				if (at >= end) break;
			}
			return { end, sideways: box.scrollWidth - box.clientWidth, wrong: wrong.slice(0, 5), first: stops[0], last: stops.at(-1)!, tops: stops.map((one) => one[0]), under: stops.map((one) => one[1]) };
		},
		{ menu, step, strip: BAR }
	);

/** The colour each header is painted with and the one of what is behind the menu: the page of a desktop, the sheet of a phone. */
const backgrounds = (page: FixturePage) =>
	page.raw.evaluate((menu) => {
		const nav = document.querySelector(menu)!;
		// The list has no box: what is behind it is the sheet of a phone, or the ground of the page on a desktop
		const behind = getComputedStyle(nav.closest('.t-sheet') ?? document.documentElement).backgroundColor;
		return { behind, heads: [...nav.querySelectorAll('button.t-contents-head')].map((one) => getComputedStyle(one).backgroundColor) };
	}, menu);

const screens = [
	{ place: 'phone', width: 320, height: 568, touch: true },
	{ place: 'phone', width: 390, height: 664, touch: true },
	{ place: 'desktop', width: 720, height: 600, touch: false },
	{ place: 'desktop', width: 1440, height: 760, touch: false }
] as const;

describe('the headers of the two sections, always in view', () => {
	for (const theme of behaviorThemes) {
		for (const { place, width, height, touch } of screens) {
			it(`stay whole, with nothing over or beside them, at every place the menu is scrolled to, with either section open (${width}, ${theme})`, async () => {
				for (const [path, open] of [['start', 'Foundations'], ['components/selection', 'Components']] as const) {
					const page = await openMenu(path, place, { width, height, touch, theme });
					try {
						const seen = await walk(page);
						expect(seen.end, open).toBeGreaterThan(100);
						expect(seen.wrong, open).toEqual([]);
						// Foundations ends at the top of the box and never goes past it
						expect(seen.last[0], open).toBeCloseTo(0, 0);
						expect(Math.min(...seen.tops), open).toBeGreaterThanOrEqual(-0.5);
						// Components never covers Foundations
						expect(Math.min(...seen.under), open).toBeGreaterThanOrEqual(-0.5);
						if (open === 'Foundations') {
							// Not reached yet, Components waits at the bottom of the box
							expect(seen.first[2], open).toBeCloseTo(0, 0);
						} else {
							// Reached, it stays right under Foundations
							expect(seen.last[1], open).toBeCloseTo(0, 0);
						}
						const colors = await backgrounds(page);
						expect(colors.behind, open).not.toBe('rgba(0, 0, 0, 0)');
						expect(colors.heads, open).toEqual([colors.behind, colors.behind]);
						expect(seen.sideways, open).toBe(0);
					} finally {
						await page.close();
					}
				}
			}, 60000);
		}
	}
});

/** How far under the last header above it the first label of the open section is: negative when a header covers it. */
const underHeaders = (page: FixturePage, section: Section) =>
	page.raw.evaluate(
		({ menu, section }) => {
			const head = [...document.querySelectorAll(`${menu} button.t-contents-head`)].find((one) => one.textContent!.includes(section))!;
			return head.nextElementSibling!.firstElementChild!.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
		},
		{ menu, section }
	);

/** Scrolls what the menu scrolls in to its end. */
const toEnd = (page: FixturePage) =>
	page.raw.evaluate((menu) => {
		let box = document.querySelector<HTMLElement>(menu)!;
		while (!/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement!;
		box.scrollTop = box.scrollHeight;
	}, menu);

for (const place of ['phone', 'desktop'] as const) {
	describe(`the headers in view, used on a ${place}`, () => {
		it('shows a section from its first family when it is opened after the other was read to its end', async () => {
			const page = await openMenu('components/selection', place);
			try {
				for (const section of ['Foundations', 'Components'] as const) {
					await toEnd(page);
					await press(page, place, section);
					expect(await underHeaders(page, section), section).toBeGreaterThanOrEqual(0);
					expect((await walk(page)).wrong, section).toEqual([]);
				}
			} finally {
				await page.close();
			}
		}, 60000);

		it('does not leave behind a header the link that takes the focus', async () => {
			const page = await openMenu('components/selection', place);
			try {
				// A link inside what scrolls but wholly behind a header: behind the two of the top, and behind Components at the bottom
				for (const [section, label, behind] of [['Components', 'Lists', 'top'], ['Foundations', 'Desktop screens', 'bottom']] as const) {
					if ((await header(page, section).getAttribute('aria-expanded')) !== 'true') await press(page, place, section);
					const link = page.raw.locator(`${menu} a`, { hasText: new RegExp(`^${label}$`) });
					await link.evaluate((one, { menu, behind }) => {
						let box = document.querySelector<HTMLElement>(menu)!;
						while (!/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement!;
						const around = box.getBoundingClientRect();
						const own = one.getBoundingClientRect();
						box.scrollTop += behind === 'top' ? own.top - around.top - 50 : own.bottom - Math.min(around.bottom, innerHeight) + 2;
					}, { menu, behind });
					const free = () =>
						link.evaluate((one) => {
							const box = one.getBoundingClientRect();
							return [box.top + 2, box.bottom - 2].every((y) => one.contains(document.elementFromPoint(box.left + box.width / 2, y)));
						});
					expect(await free(), `${label} before`).toBe(false);
					await link.focus();
					expect(await free(), label).toBe(true);
				}
			} finally {
				await page.close();
			}
		}, 60000);
	});
}

describe('the open section of the menu, read', () => {
	const wanted = {
		Foundations: [
			'# Color', 'Brand palette', 'UI neutrals', 'Color roles', 'Accent palette',
			'# Tipografía', 'Typography', 'Type scale',
			'# Forma y movimiento', 'Space', 'Layout', 'Radius', 'Motion', 'Iconography', 'Statuses',
			'# Pantallas y accesibilidad', 'Accessibility', 'Screens and order', 'Screen flows', 'Desktop screens',
			'# Contrato', 'Public API', 'Changes', 'Testing', 'Migration'
		],
		Components: [
			'# Acciones y entrada', 'Buttons', 'Copy button', 'Selection', 'Choice', 'Checkbox', 'Switch', 'Field', 'DatePicker', 'TimePicker', 'RangeField', 'Autocomplete', 'Inputs', 'Scanner',
			'# Contenido', 'Lists', 'Line items', 'Locked row', 'Photo cards', 'Images', 'Badges', 'Code display', 'QR code', 'Tracker compact', 'Figures', 'Meter',
			'# Avisos', 'Toast', 'Feedback', 'Progress',
			'# Superficies', 'Cards', 'Menus', 'Dialog', 'Sheets', 'Side panel', 'Detail sheet', 'Disclosure', 'Command palette',
			'# Navegación', 'Navigation', 'Tab screen', 'Steps', 'Pagination', 'Tabs', 'Breadcrumbs', 'On this page',
			'# Estructura', 'Desktop', 'Footer'
		]
	};

	for (const place of ['phone', 'desktop'] as const) {
		it(`has each page under the label of its family, with no card or box around a family, on a ${place}`, async () => {
			const page = await openMenu('start', place);
			try {
				for (const section of ['Foundations', 'Components'] as const) {
					if ((await header(page, section).getAttribute('aria-expanded')) !== 'true') await press(page, place, section);
					// The pointer leaves the menu: the tint of a link under it is the one of its hover, not a box
					if (place === 'desktop') await page.raw.mouse.move(1000, 400);
					const read = await header(page, section).evaluate((head) =>
						[...head.nextElementSibling!.children].map((one) => {
							const style = getComputedStyle(one);
							const boxed = parseFloat(style.borderTopWidth) > 0 || style.boxShadow !== 'none' || (!one.hasAttribute('aria-current') && style.backgroundColor !== 'rgba(0, 0, 0, 0)');
							return `${one.matches('.t-contents-group') ? '# ' : one.matches('a') ? '' : `${one.tagName} `}${one.textContent!.trim()}${boxed ? ' (boxed)' : ''}`;
						})
					);
					expect(read, section).toEqual(wanted[section]);
				}
			} finally {
				await page.close();
			}
		}, 60000);
	}
});
