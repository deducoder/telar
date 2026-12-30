import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openPiece } from '../browser/harness';
import { heavyTexts } from '../browser/heavy';
import { INLINE_PIECES } from './inline';

const pieces = readdirSync(fileURLToPath(new URL('./pieces/', import.meta.url)))
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => file.replace('.svelte', ''));

afterAll(closeHarness);

describe('the layout of the pieces in the playground, the way a product puts them', () => {
	it('names the inline pieces explicitly, and every one of them is a piece of the playground', () => {
		expect(INLINE_PIECES).toEqual(['Button', 'CopyButton', 'Pill', 'Badge', 'IconButton', 'Link', 'QrCode', 'Switch']);
		for (const name of INLINE_PIECES) expect(pieces).toContain(name);
	});

	it('stretches every state of every other piece to the whole width of the page, with no text in 600 or more', async () => {
		for (const name of pieces.filter((piece) => !INLINE_PIECES.includes(piece))) {
			const page = await openPiece(name);
			try {
				// What a state draws, except what has a size of its own: hidden helpers (1px or less), the 20px check and radio of Telar, a loose Select, as wide as its value,
				// and what the sample sets to a width on purpose (a card of a grid, a skeleton at 60 %, an image box)
				const states = await page.raw.$$eval('[data-state]', (sections) =>
					sections.map((section) => ({
						name: section.getAttribute('data-state'),
						width: section.getBoundingClientRect().width,
						content: [...section.children]
							.slice(1)
							.filter((child) => child.getBoundingClientRect().width > 1 && !child.matches('.t-check, .t-radio, .t-select--compact') && !(child as HTMLElement).style.width && !(child.firstElementChild as HTMLElement | null)?.style.width)
							.map((child) => child.getBoundingClientRect().width)
					}))
				);
				expect(await heavyTexts(page.raw), name).toEqual([]);
				expect(states.length, name).toBeGreaterThan(0);
				for (const state of states) for (const width of state.content) expect(width, `${name} · ${state.name}`).toBeGreaterThanOrEqual(state.width - 0.5);
			} finally {
				await page.close();
			}
		}
	}, 600000);

	it('keeps the inline pieces at their natural width, with no text in 600 or more', async () => {
		for (const name of INLINE_PIECES) {
			const page = await openPiece(name);
			try {
				const first = await page.raw.$eval('[data-state]', (section) => ({
					width: section.getBoundingClientRect().width,
					content: section.children[1].getBoundingClientRect().width
				}));
				expect(await heavyTexts(page.raw), name).toEqual([]);
				expect(first.content, name).toBeLessThan(first.width);
			} finally {
				await page.close();
			}
		}
	}, 120000);

	it('draws each state of SidePanel in a window of the width of a computer, scaled to fit a phone', async () => {
		const page = await openPiece('SidePanel', { width: 390, height: 844, touch: true });
		try {
			const expected: Record<string, { width: number; layout: string }> = {
				'Zones': { width: 1024, layout: '.t-sidepanel--zones' },
				'With status': { width: 1024, layout: '.t-sidepanel--zones .t-badge--plain' },
				'Question over it': { width: 1024, layout: '.t-dialog[role="alertdialog"]' }
			};
			for (const [state, want] of Object.entries(expected)) {
				const section = page.raw.locator(`[data-state="${state}"]`);
				const handle = await section.locator('iframe').elementHandle();
				const frame = await handle!.contentFrame();
				await frame!.waitForSelector(want.layout, { timeout: 10000 });
				// The window has the width of its device, the layout that fits it, and nothing spills out of it
				const inside = await frame!.evaluate(() => ({ width: window.innerWidth, spills: document.documentElement.scrollWidth > window.innerWidth }));
				expect(inside.width, state).toBe(want.width);
				expect(inside.spills, state).toBe(false);
				// And the box of the gallery shows it whole inside the width of the page, with nothing wider than the phone
				const box = await section.locator('.box').evaluate((el) => ({ box: el.getBoundingClientRect().width, frame: el.querySelector('iframe')!.getBoundingClientRect().width, page: window.innerWidth }));
				expect(box.frame, state).toBeLessThanOrEqual(box.box + 0.5);
				expect(box.box, state).toBeLessThanOrEqual(box.page);
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 120000);

	it('draws the Disclosure with its title in one row and its arrow at the end', async () => {
		const disclosure = await openPiece('Disclosure');
		try {
			const row = await disclosure.raw.$eval('[data-state="Closed"] button.t-disc', (button) => {
				const box = button.getBoundingClientRect();
				const title = button.querySelector('.t-disc-t')!.getBoundingClientRect();
				const arrow = button.querySelector('svg:last-of-type, .t-ico:last-child')!.getBoundingClientRect();
				return { left: box.left, right: box.right, titleHeight: title.height, arrowRight: arrow.right };
			});
			expect(row.titleHeight).toBeLessThan(30);
			expect(row.right - row.arrowRight).toBeLessThan(24);
		} finally {
			await disclosure.close();
		}
	}, 60000);

	it('draws the empty Editable list as wide as the one with rows, with its add button centered', async () => {
		const list = await openPiece('EditableList');
		try {
			const width = (state: string, selector: string) => list.raw.$eval(`[data-state="${state}"] ${selector}`, (el) => el.getBoundingClientRect().width);
			const withRows = await width('With items', '.t-rep');
			expect(await width('Empty', '.t-rep')).toBeCloseTo(withRows, 0);
			expect(await width('Empty', '.t-rep > .t-add')).toBeCloseTo(withRows, 0);
			expect(await width('Empty', '.t-rep > .t-add > .t-btn')).toBeLessThan(withRows);
		} finally {
			await list.close();
		}
	}, 60000);

	it('draws the meters together inside a group card with its title row, as the canvas does', async () => {
		const page = await openPiece('Meter');
		try {
			const together = '[data-state="Several together"]';
			expect(await page.raw.locator(`${together} > .t-group > .t-line + .t-meters > .t-meter`).count()).toBe(3);
			expect(await page.raw.locator(`${together} > .t-meters`).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('names the numbers of the pair so the first limits the second from above, and lets the equal ones be equal', async () => {
		const page = await openPiece('NumberPair');
		try {
			const read = (state: string) =>
				page.raw.$eval(`[data-state="${state}"]`, (section) => ({
					labels: [...section.querySelectorAll('label')].map((label) => label.textContent!.trim()),
					values: [...section.querySelectorAll('input')].map((input) => Number(input.value)),
					help: section.querySelector('.t-help')!.textContent!
				}));
			for (const state of ['Default', 'At minimum', 'Equal']) {
				const { labels, values, help } = await read(state);
				expect(labels, state).toEqual(['Lleva', 'Paga']);
				expect(help, state).toContain('no puede pasar de');
				if (state === 'Equal') expect(values[1], state).toBe(values[0]);
				else expect(values[1], state).toBeLessThan(values[0]);
			}
			// With margin 0 the numbers stay equal: the second does not drop below the first
			const equal = await read('Equal');
			expect(equal.values).toEqual([3, 3]);
		} finally {
			await page.close();
		}
	});

	it('en una computadora dibuja cada campo de DatePicker con su caja y su valor, y sus calendarios abiertos en años y meses', async () => {
		const page = await openPiece('DatePicker', { width: 1280, height: 800 });
		try {
			const fields = await page.raw.$$eval('[data-state]:has(.t-field)', (sections) =>
				sections.map((section) => ({
					state: section.getAttribute('data-state'),
					text: section.querySelector('.t-affix > button.t-date')?.textContent?.trim() ?? '',
					height: section.querySelector('.t-affix > button.t-date')?.getBoundingClientRect().height ?? 0
				}))
			);
			const day = '22 de diciembre de 2026';
			expect(fields.map(({ state, text }) => [state, text])).toEqual([
				['Empty', 'Elige un día'],
				['With value', day],
				['Optional, with help', day],
				['With error', 'Elige un día'],
				['Disabled', day]
			]);
			for (const { state, height } of fields) expect(height, state!).toBeGreaterThan(0);
			for (const [state, grid] of [['Years', '.t-cal-choices:not(.t-cal-choices--months)'], ['Months', '.t-cal-choices--months'], ['Months at 320', '.t-cal-choices--months']])
				expect(await page.raw.locator(`[data-state="${state}"] ${grid} button.is-on`).count(), state).toBe(1);
		} finally {
			await page.close();
		}
	}, 60000);
});
