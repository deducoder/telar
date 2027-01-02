import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type Box, type FixturePage } from '../../../tests/browser/harness';
import { chosen, hour, middle, minute, slide } from '../../../tests/browser/columns';

afterAll(closeHarness);

const field = 'input[role="combobox"]';
const panel = '[role="dialog"].t-times';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
const closed = (page: FixturePage) => page.raw.waitForSelector(`${field}[aria-expanded="false"]`);
const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.id || document.activeElement!.getAttribute('aria-label'));
/** Every edge of a box, to the pixel. */
const edges = ({ top, right, bottom, left }: Box) => [top, right, bottom, left].map(Math.round);

describe('TimePicker on a tablet and a computer', () => {
	it.each([
		[768, 1024, true, '328', 176],
		[744, 1133, true, '328', 176],
		[1280, 800, false, '328', 176],
		[1280, 800, false, '140', 140]
	])('shows its columns over the content at %i by %i, 8 from its field and as wide as it, and moves nothing', async (width, height, touch, wide, measure) => {
		const page = await openFixture('TimePickerFixture', { width, height, touch, props: { wide } });
		try {
			await page.raw.waitForSelector(field);
			expect(await page.raw.inputValue(field)).toBe('10:30');
			const before = edges(await page.rect('#after'));
			if (touch) await page.raw.tap(field);
			else await page.raw.click(field);
			await shown(page);
			const [box, columns] = [await page.rect(field), await page.rect(panel)];
			expect([columns.top - box.bottom, columns.left - box.left, columns.width, box.width, columns.height]).toEqual([8, 0, measure, measure, 270]);
			expect(edges(await page.rect('#after'))).toEqual(before);
			// It is over what follows the field
			expect(await page.raw.evaluate(() => {
				const { x, y } = document.querySelector('#after')!.getBoundingClientRect();
				return !!document.elementFromPoint(x + 20, y + 10)!.closest('[role="dialog"]');
			})).toBe(true);
			expect(await chosen(page)).toBe('10:30');
		} finally {
			await page.close();
		}
	});

	it('changes its field at the same time as its columns, in 12 hours too, and keeps its value in HH:MM', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, props: { cycle: '12', value: '11:59' } });
		try {
			await page.raw.click(field);
			await shown(page);
			const next = await middle(page, minute, 1);
			await page.raw.mouse.click(next.x, next.y);
			expect(await chosen(page)).toBe('12 pm:00');
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual(['12:00 pm', '12:00']);
			expect(await page.raw.inputValue('input[name="time"]')).toBe('12:00');
		} finally {
			await page.close();
		}
	});

	it('changes its field and its value with every move of a column, and stops in a whole row', async () => {
		const page = await openFixture('TimePickerFixture', { width: 768, height: 1024, touch: true });
		try {
			await page.raw.tap(field);
			await shown(page);
			await chosen(page);
			await page.raw.evaluate(() => {
				const seen: string[][] = ((window as unknown as { seen: string[][] }).seen = []);
				const lists = [...document.querySelectorAll('.t-times-list')];
				const band = () => lists.map((list) => list.querySelectorAll('.t-times-rows > *')[Math.round(list.scrollTop / 44)].textContent).join(':');
				const read = () => seen.push([band(), document.querySelector<HTMLInputElement>('input[role="combobox"]')!.value, document.querySelector('#value')!.textContent!]);
				for (const list of lists) list.addEventListener('scroll', () => queueMicrotask(read));
			});
			await slide(page, hour, 150);
			await chosen(page);
			await slide(page, minute, -150);
			const last = await chosen(page);
			const seen = await page.raw.evaluate(() => (window as unknown as { seen: string[][] }).seen);
			expect(new Set(seen.map(([band]) => band)).size).toBeGreaterThan(4);
			for (const [band, text, value] of seen) expect([text, value]).toEqual([band, band]);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual([last, last]);
			for (const column of [hour, minute]) expect(await page.raw.locator(column).evaluate((list) => list.scrollTop % 44)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('stays empty with its columns open, at the time it is, until one is chosen', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, props: { value: '', step: '30' } });
		try {
			expect(await page.attribute(field, 'placeholder')).toBe('Elige una hora');
			await page.raw.click(field);
			await shown(page);
			const at = await chosen(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual(['', '']);
			const { x, y } = await middle(page, minute);
			await page.raw.mouse.click(x, y);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual([at, at]);
		} finally {
			await page.close();
		}
	});
});

describe('the panel of a TimePicker', () => {
	it('closes with Escape, with Enter, with a touch out of it and with Tab after its last column, and keeps what was chosen', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800 });
		const press = async (...keys: string[]) => {
			for (const key of keys) await page.raw.keyboard.press(key);
		};
		try {
			// From the field, the arrow opens it and goes to the hour
			await page.raw.locator(field).focus();
			await press('ArrowDown');
			await shown(page);
			await page.raw.waitForFunction(() => document.activeElement!.getAttribute('aria-label') === 'Hora');
			await press('ArrowDown');
			expect(await chosen(page)).toBe('11:30');
			await press('Escape');
			await closed(page);
			expect([await focused(page), await page.raw.inputValue(field)]).toEqual(['time', '11:30']);

			await press('ArrowDown');
			await shown(page);
			await page.raw.waitForFunction(() => document.activeElement!.getAttribute('aria-label') === 'Hora');
			await press('ArrowRight', 'ArrowDown');
			expect(await chosen(page)).toBe('11:31');
			await press('Enter');
			await closed(page);
			expect([await focused(page), await page.raw.inputValue(field)]).toEqual(['time', '11:31']);

			// Touched again while it is open, the field keeps it open
			await page.raw.click(field);
			await shown(page);
			await page.raw.click(field);
			await page.raw.click('label');
			await page.quiet();
			expect(await page.attribute(field, 'aria-expanded')).toBe('true');
			await page.raw.mouse.click(900, 700);
			await closed(page);
			// Closed, it does not make the page longer
			await page.raw.waitForFunction(() => !document.querySelector('.t-times'));

			await page.raw.click(field);
			await shown(page);
			await press('Tab', 'Tab');
			expect(await focused(page)).toBe('Minuto');
			await press('Tab');
			await closed(page);
			expect(await focused(page)).toBe('next');
		} finally {
			await page.close();
		}
	});

	it('stays open with a press in it that lands on no number, and Escape still closes it', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800 });
		try {
			await page.raw.click(field);
			await shown(page);
			const box = await page.rect(panel);
			await page.raw.mouse.click(box.left + 40, box.top + 20);
			await page.quiet();
			expect(await page.attribute(field, 'aria-expanded')).toBe('true');
			await page.raw.keyboard.press('Escape');
			await closed(page);
		} finally {
			await page.close();
		}
	});

	it.each([
		['comes 8 px from its field', false, '0px -8px'],
		['only fades with less motion', true, 'none']
	])('%s', async (_, reducedMotion, from) => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, reducedMotion });
		try {
			await page.raw.waitForSelector(field);
			// Read by the time of the movement itself, and then let go on. It is held when the piece changes, before any frame: on a slow page the
			// next one may come with the movement over, and so does the event that says it has started
			await page.raw.evaluate(() => {
				const seen: string[][] = ((window as unknown as { seen: string[][] }).seen = []);
				const held = new Set<Animation>();
				new MutationObserver(() => {
					const wrap = document.querySelector('.t-menu-wrap');
					if (!wrap) return;
					const moves = wrap.getAnimations().filter((one) => !held.has(one));
					if (!moves.length) return;
					for (const one of moves) {
						held.add(one);
						one.pause();
					}
					for (const at of [0, 60]) {
						for (const one of moves) one.currentTime = at;
						seen.push([getComputedStyle(wrap).translate, getComputedStyle(wrap).opacity]);
					}
					for (const one of moves) {
						one.currentTime = 0;
						one.play();
					}
				}).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
			});
			await page.raw.click(field);
			await shown(page);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction(() => !document.querySelector('.t-times'));
			const seen = await page.raw.evaluate(() => (window as unknown as { seen: string[][] }).seen);
			// It comes and it goes, each one read at its start and on its way
			expect(seen).toHaveLength(4);
			expect([seen[0][1], seen[2][1]]).toEqual(['0', '1']);
			for (const [, opacity] of [seen[1], seen[3]]) expect(Number(opacity) > 0 && Number(opacity) < 1, opacity).toBe(true);
			expect(seen[0][0]).toBe(from);
			const moved = seen.map(([translate]) => translate).filter((one) => one !== 'none' && one !== '0px');
			if (from === 'none') expect(moved).toEqual([]);
			else {
				expect(moved.length).toBeGreaterThan(0);
				for (const one of moved) expect(Math.abs(parseFloat(one.split(' ')[1]))).toBeLessThanOrEqual(8);
			}
		} finally {
			await page.close();
		}
	});
});

describe('a TimePicker inside a box', () => {
	it('opens over a medium sheet of a tablet, and its columns slide with a finger while the sheet stays as it is', async () => {
		const page = await openFixture('SheetTimeFixture', { width: 768, height: 1024, touch: true });
		try {
			await page.raw.waitForSelector(field);
			await still(page.raw, '.t-sheet');
			const sheet = edges(await page.rect('.t-sheet'));
			await page.raw.tap(field);
			await shown(page);
			const [box, columns] = [await page.rect(field), await page.rect(panel)];
			expect([columns.top - box.bottom, columns.width].map(Math.round)).toEqual([8, 176]);
			expect(await chosen(page)).toBe('10:30');
			await slide(page, hour, 132);
			const after = await chosen(page);
			expect(after).not.toBe('10:30');
			expect(await page.raw.textContent('#value')).toBe(after);
			await slide(page, hour, -132);
			await chosen(page);
			expect(edges(await page.rect('.t-sheet'))).toEqual(sheet);
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBe(0);
			expect(await page.attribute(field, 'aria-expanded')).toBe('true');
			await page.raw.locator(hour).focus();
			await page.raw.keyboard.press('Escape');
			await closed(page);
			expect(await page.raw.textContent('#closed')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it.each(['dialog', 'panel'])('is whole and in reach over a %s', async (box) => {
		const page = await openFixture('SheetTimeFixture', { width: 1280, height: 800, props: { box } });
		try {
			await page.raw.click(field);
			await shown(page);
			const { top, right, bottom, left, width } = await page.rect(panel);
			expect(width).toBe((await page.rect(field)).width);
			for (const [x, y] of [[left + 20, top + 4], [right - 20, top + 4], [left + 20, bottom - 4], [right - 20, bottom - 4]]) {
				expect(await page.raw.evaluate(([x, y]) => !!document.elementFromPoint(x, y)!.closest('.t-times'), [x, y])).toBe(true);
			}
			const at = await middle(page, hour, 1);
			await page.raw.mouse.click(at.x, at.y);
			await chosen(page);
			expect(await page.raw.textContent('#value')).toBe('11:30');
		} finally {
			await page.close();
		}
	});
});

describe('the columns of a TimePicker for a screen reader', () => {
	/** What each column says: by its role and its name and, in Chromium, as the browser itself tells a screen reader. */
	async function said(page: FixturePage) {
		const columns = await Promise.all(
			['Hora', 'Minuto'].map(async (name) => {
				const column = page.raw.getByRole('spinbutton', { name, exact: true });
				return [name, await column.getAttribute('aria-valuenow'), await column.getAttribute('aria-valuetext')];
			})
		);
		if ((process.env.TELAR_ENGINE ?? 'chromium') === 'chromium') {
			const session = await page.raw.context().newCDPSession(page.raw);
			const { nodes } = await session.send('Accessibility.getFullAXTree');
			await session.detach();
			const told = nodes.filter((one) => !one.ignored && one.role?.value === 'spinbutton').map((one) => [one.name?.value, String(one.value?.value)]);
			// Chromium gives here no text of a value, not even of a plain slider: that one is read from its attribute
			expect(told).toEqual(columns.map(([name, now]) => [name, now]));
		}
		return columns;
	}

	it.each([
		['24', ['Hora', '17', '17'], ['Hora', '18', '18']],
		['12', ['Hora', '17', '5 pm'], ['Hora', '18', '6 pm']]
	])('say what is chosen as they open, after a key and after a slide, in %s hours', async (cycle, before, after) => {
		const page = await openFixture('TimePickerFixture', { width: 768, height: 1024, touch: true, props: { cycle, value: '17:30' } });
		try {
			await page.raw.tap(field);
			await shown(page);
			await chosen(page);
			expect(await said(page)).toEqual([before, ['Minuto', '30', '30']]);
			await page.raw.locator(hour).focus();
			await page.raw.keyboard.press('ArrowDown');
			await chosen(page);
			expect(await said(page)).toEqual([after, ['Minuto', '30', '30']]);
			await slide(page, minute, -150);
			const last = (await chosen(page)).split(':')[1];
			expect(last).not.toBe('30');
			expect(await said(page)).toEqual([after, ['Minuto', String(Number(last)), last]]);
		} finally {
			await page.close();
		}
	});
});

describe('the columns of a TimePicker with the keyboard of a tablet', () => {
	it.each([true, false])('are whole over it, next to their field, with the keyboard there before they open: %s', async (before) => {
		const page = await openFixture('TimePickerFixture', { width: 768, height: 1024, touch: true, props: { top: '300' } });
		try {
			await page.raw.waitForSelector(field);
			if (before) await page.cutViewport({ height: 600 });
			await page.raw.tap(field);
			await shown(page);
			if (!before) await page.cutViewport({ height: 600 });
			await page.quiet();
			expect(await page.raw.locator(`.t-menu-wrap:not(.is-closed) ${panel}`).count()).toBe(1);
			const [box, columns] = [await page.rect(field), await page.rect(panel)];
			expect(box.top - columns.bottom).toBeCloseTo(8, 0);
			expect([columns.top >= 0, columns.bottom <= 600]).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});
});
