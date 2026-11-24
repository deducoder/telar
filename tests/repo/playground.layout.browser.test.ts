import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openPiece } from './browser/harness';
import { INLINE_PIECES } from './playground/inline';

const pieces = readdirSync(fileURLToPath(new URL('./playground/pieces/', import.meta.url)))
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => file.replace('.svelte', ''));

afterAll(closeHarness);

describe('the layout of the pieces in the playground, the way a product puts them', () => {
	it('names the inline pieces explicitly, and every one of them is a piece of the playground', () => {
		expect(INLINE_PIECES).toEqual(['Button', 'Pill', 'Badge', 'IconButton', 'Link', 'Switch']);
		for (const name of INLINE_PIECES) expect(pieces).toContain(name);
	});

	it('stretches every state of every other piece to the whole width of the page', async () => {
		for (const name of pieces.filter((piece) => !INLINE_PIECES.includes(piece))) {
			const page = await openPiece(name);
			try {
				// What a state draws, except what has a size of its own: hidden helpers (1px or less), the 20px check and radio of Telar,
				// and what the sample sets to a width on purpose (a card of a grid, a skeleton at 60 %, an image box)
				const states = await page.raw.$$eval('[data-state]', (sections) =>
					sections.map((section) => ({
						name: section.getAttribute('data-state'),
						width: section.getBoundingClientRect().width,
						content: [...section.children]
							.slice(1)
							.filter((child) => child.getBoundingClientRect().width > 1 && !child.matches('.t-check, .t-radio') && !(child as HTMLElement).style.width && !(child.firstElementChild as HTMLElement | null)?.style.width)
							.map((child) => child.getBoundingClientRect().width)
					}))
				);
				expect(states.length, name).toBeGreaterThan(0);
				for (const state of states) for (const width of state.content) expect(width, `${name} · ${state.name}`).toBeGreaterThanOrEqual(state.width - 0.5);
			} finally {
				await page.close();
			}
		}
	}, 600000);

	it('keeps the inline pieces at their natural width', async () => {
		for (const name of INLINE_PIECES) {
			const page = await openPiece(name);
			try {
				const first = await page.raw.$eval('[data-state]', (section) => ({
					width: section.getBoundingClientRect().width,
					content: section.children[1].getBoundingClientRect().width
				}));
				expect(first.content, name).toBeLessThan(first.width);
			} finally {
				await page.close();
			}
		}
	}, 120000);

	it('draws the Disclosure with its title in one row and its arrow at the end', async () => {
		const disclosure = await openPiece('Disclosure');
		try {
			const row = await disclosure.raw.$eval('[data-state="Cerrado"] button.t-disc', (button) => {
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

	it('draws the empty Editable list as wide as the one with rows', async () => {
		const list = await openPiece('EditableList');
		try {
			const width = (state: string, selector: string) => list.raw.$eval(`[data-state="${state}"] ${selector}`, (el) => el.getBoundingClientRect().width);
			const withRows = await width('Con productos', '.t-rep');
			expect(await width('Vacía', '.t-rep')).toBeCloseTo(withRows, 0);
			expect(await width('Vacía', '.t-rep > button.t-btn--icon')).toBeCloseTo(withRows, 0);
		} finally {
			await list.close();
		}
	}, 60000);

	it('draws the meters together inside a group card with its title row, as the canvas does', async () => {
		const page = await openPiece('Meter');
		try {
			const together = '[data-state="Varios juntos"]';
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
			for (const state of ['Normal', 'En el mínimo', 'Iguales']) {
				const { labels, values, help } = await read(state);
				expect(labels, state).toEqual(['Lleva', 'Paga']);
				expect(help, state).toContain('no puede pasar de');
				if (state === 'Iguales') expect(values[1], state).toBe(values[0]);
				else expect(values[1], state).toBeLessThan(values[0]);
			}
			// With margin 0 the numbers stay equal: the second does not drop below the first
			const equal = await read('Iguales');
			expect(equal.values).toEqual([3, 3]);
		} finally {
			await page.close();
		}
	});
});
