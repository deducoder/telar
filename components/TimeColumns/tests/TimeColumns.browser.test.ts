import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { chosen, hour, middle, minute, rows, slide } from '../../../tests/browser/columns';

afterAll(closeHarness);

describe('the two columns of a time', () => {
	it.each([
		['24', ['08', '09', '10', '11', '12']],
		['12', ['8 am', '9 am', '10 am', '11 am', '12 pm']]
	])('have five rows of 44 each, with the chosen ones in the band, in %s hours', async (cycle, hours) => {
		const page = await openFixture('TimeColumnsFixture', { width: 390, height: 844, props: { cycle } });
		try {
			expect(await rows(page, hour)).toEqual(hours);
			expect(await rows(page, minute)).toEqual(['28', '29', '30', '31', '32']);
			const [panel, column] = [await page.rect('#panel'), await page.rect(hour)];
			expect([panel.width, panel.height, column.height]).toEqual([176, 270, 220]);
			// Its band is the third row, whole
			expect(column.top + 88 - panel.top).toBe(129);
			expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('#panel')!, '::before').top)).toBe('128px');
		} finally {
			await page.close();
		}
	});
});

describe('a column that slides', () => {
	it('stops in a whole row, and gives at each moment the time that is in the band', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 768, height: 1024, touch: true });
		try {
			// What the band has and what was given, each time that it moves and in the same turn
			await page.raw.evaluate(() => {
				const seen: string[] = ((window as unknown as { seen: string[] }).seen = []);
				const lists = [...document.querySelectorAll('.t-times-list')];
				const text = (list: Element) => list.querySelectorAll('.t-times-rows > *')[Math.round(list.scrollTop / 44)].textContent;
				for (const list of lists) list.addEventListener('scroll', () => queueMicrotask(() => seen.push(`${lists.map(text).join(':')} ${document.querySelector('#value')!.textContent}`)));
			});
			await slide(page, hour, 150);
			const after = await chosen(page);
			expect(await page.raw.textContent('#value')).toBe(after);
			expect(after).toMatch(/^1[2-9]:30$/);
			await slide(page, minute, -100);
			const last = await chosen(page);
			expect(await page.raw.textContent('#value')).toBe(last);
			expect(Number(last.slice(3))).toBeLessThan(30);
			const seen = await page.raw.evaluate(() => (window as unknown as { seen: string[] }).seen);
			expect(new Set(seen).size).toBeGreaterThan(3);
			for (const one of seen) expect(one.split(' ')[0]).toBe(one.split(' ')[1]);
		} finally {
			await page.close();
		}
	});

	it('goes to the time the product puts, and gives nothing for it', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 768, height: 1024 });
		try {
			await page.raw.evaluate(() => (window as unknown as { set: (next: string) => void }).set('15:07'));
			expect(await chosen(page)).toBe('15:07');
			expect(await page.raw.textContent('#given')).toBe('');
		} finally {
			await page.close();
		}
	});

	it('is at its time when it is drawn after its time was put, as with styles that come later', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800 });
		try {
			await page.raw.evaluate(async () => {
				const panel = document.querySelector<HTMLElement>('#panel')!;
				panel.style.display = 'none';
				(window as unknown as { set: (next: string) => void }).set('15:07');
				// Not drawn in a whole frame
				for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
				panel.style.display = '';
			});
			expect(await chosen(page)).toBe('15:07');
			expect(await page.raw.textContent('#given')).toBe('');
		} finally {
			await page.close();
		}
	});

	it('starts at the time it is when none is chosen, and chooses only once it moves', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 768, height: 1024, touch: true, props: { value: '', step: '15' }, prepare: (page) => page.clock.setFixedTime(new Date(2026, 11, 24, 13, 5)) });
		try {
			// `chosen` counts its time with the clock of the page, which goes on
			expect(await chosen(page)).toBe('13:15');
			expect(await page.raw.textContent('#value')).toBe('');
			await slide(page, minute, 44);
			expect(await page.raw.textContent('#value')).toBe(await chosen(page));
			expect(await page.raw.textContent('#value')).not.toBe('');
		} finally {
			await page.close();
		}
	});
});

describe('a number of the columns that is touched', () => {
	it.each([
		['slides', false],
		['goes at once with less motion', true]
	])('%s to the band', async (_, reducedMotion) => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, reducedMotion });
		try {
			await page.raw.evaluate(() => {
				const places: number[] = ((window as unknown as { places: number[] }).places = []);
				const list = document.querySelector('.t-times-list')!;
				list.addEventListener('scroll', () => places.push(list.scrollTop % 44));
			});
			const over = await middle(page, hour, 2);
			await page.raw.mouse.click(over.x, over.y);
			expect(await chosen(page)).toBe('12:30');
			const under = await middle(page, minute, -1);
			await page.raw.mouse.click(under.x, under.y);
			expect(await chosen(page)).toBe('12:29');
			expect(await page.raw.textContent('#value')).toBe('12:29');
			// Between two rows only when it slides
			expect((await page.raw.evaluate(() => (window as unknown as { places: number[] }).places)).some((one) => one > 1 && one < 43)).toBe(!reducedMotion);
		} finally {
			await page.close();
		}
	});

	it('is chosen where it is when it was already in the band and nothing was chosen', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { value: '' } });
		try {
			const shown = await chosen(page);
			expect(await page.raw.textContent('#value')).toBe('');
			const { x, y } = await middle(page, hour);
			await page.raw.mouse.click(x, y);
			expect(await page.raw.textContent('#value')).toBe(shown);
		} finally {
			await page.close();
		}
	});
});
