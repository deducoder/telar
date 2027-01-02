import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';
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

	it('has rows on both sides when it is drawn later than its time, though it is the first one', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { value: '00:00', drawn: 'false' } });
		try {
			await page.raw.evaluate(() => (document.querySelector<HTMLElement>('#panel')!.style.display = 'grid'));
			expect(await chosen(page)).toBe('00:00');
			expect([await rows(page, hour), await rows(page, minute)]).toEqual([['22', '23', '00', '01', '02'], ['58', '59', '00', '01', '02']]);
			expect(await page.raw.textContent('#given')).toBe('');
		} finally {
			await page.close();
		}
	});

	it('is at its time, with rows on both sides, when what holds it is unfolded', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { value: '00:00', folded: 'true' } });
		try {
			await page.raw.click('summary');
			expect(await chosen(page)).toBe('00:00');
			expect([await rows(page, hour), await rows(page, minute)]).toEqual([['22', '23', '00', '01', '02'], ['58', '59', '00', '01', '02']]);
			expect(await page.raw.textContent('#given')).toBe('');
		} finally {
			await page.close();
		}
	});

	it.each([
		['an hour', hour, '12:30'],
		['a minute', minute, '10:32']
	])('keeps what it slid to though its last scroll is told late: %s', async (_, column, wanted) => {
		const page = await openFixture('TimeColumnsFixture', { width: 768, height: 1024, touch: true });
		try {
			await chosen(page);
			await page.raw.locator(column).evaluate((list) => {
				// What the columns do once nothing moves comes here after the slide and before its scroll is told, as in a page with much to do
				const later = window.setTimeout;
				let stopped: (() => void) | undefined;
				window.setTimeout = ((then: () => void, time: number) => later((stopped = then), time)) as typeof window.setTimeout;
				list.dispatchEvent(new Event('scroll'));
				window.setTimeout = later;
				list.scrollTop += 88;
				stopped!();
			});
			expect([await chosen(page), await page.raw.textContent('#value')]).toEqual([wanted, wanted]);
		} finally {
			await page.close();
		}
	});

	it('gives nothing when it stops being drawn just after it moved', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 768, height: 1024, touch: true });
		try {
			await chosen(page);
			await page.raw.locator(hour).evaluate((list) => {
				const later = window.setTimeout;
				let stopped: (() => void) | undefined;
				window.setTimeout = ((then: () => void, time: number) => later((stopped = then), time)) as typeof window.setTimeout;
				list.dispatchEvent(new Event('scroll'));
				window.setTimeout = later;
				document.querySelector<HTMLElement>('#panel')!.style.display = 'none';
				stopped!();
			});
			await page.quiet();
			expect(await page.raw.textContent('#given')).toBe('');
		} finally {
			await page.close();
		}
	});

	it('starts at the time it is when none is chosen, and chooses only once it moves', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 768, height: 1024, touch: true, props: { value: '', step: '15' }, prepare: (page) => page.clock.setFixedTime(new Date(2026, 11, 24, 13, 5)) });
		try {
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
				// Whether each move had arrived as soon as it was asked for: one that slides has not, however few frames the machine draws
				const arrived: boolean[] = ((window as unknown as { arrived: boolean[] }).arrived = []);
				const list = document.querySelector('.t-times-list')!;
				const go = list.scrollTo.bind(list) as (to: ScrollToOptions) => void;
				list.scrollTo = ((to: ScrollToOptions) => {
					go(to);
					arrived.push(Math.abs(list.scrollTop - to.top!) < 1);
				}) as typeof list.scrollTo;
			});
			const over = await middle(page, hour, 2);
			await page.raw.mouse.click(over.x, over.y);
			expect(await chosen(page)).toBe('12:30');
			const under = await middle(page, minute, -1);
			await page.raw.mouse.click(under.x, under.y);
			expect(await chosen(page)).toBe('12:29');
			expect(await page.raw.textContent('#value')).toBe('12:29');
			expect((await page.raw.evaluate(() => (window as unknown as { arrived: boolean[] }).arrived))[0]).toBe(reducedMotion);
		} finally {
			await page.close();
		}
	});

	it.each([
		['an hour', hour, '12:30', false],
		['a minute', minute, '10:32', false],
		['an hour, with less motion', hour, '12:30', true],
		['a minute, with less motion', minute, '10:32', true]
	])('stays in the band though its column had just stopped: %s', async (_, column, wanted, reducedMotion) => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, reducedMotion });
		try {
			await chosen(page);
			await page.raw.locator(column).evaluate((list) => {
				// What the columns do once nothing moves comes here after the touch and before the scroll is told, as in a page with much to do
				const later = window.setTimeout;
				let stopped: (() => void) | undefined;
				window.setTimeout = ((then: () => void, time: number) => later((stopped = then), time)) as typeof window.setTimeout;
				list.dispatchEvent(new Event('scroll'));
				window.setTimeout = later;
				list.querySelectorAll<HTMLElement>('.t-times-rows > *')[Math.round(list.scrollTop / 44) + 2].click();
				stopped!();
			});
			expect([await chosen(page), await page.raw.textContent('#value')]).toEqual([wanted, wanted]);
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

describe('the wheel and the keys over a column', () => {
	it('move one row with each notch, and leave the page where it is', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800 });
		try {
			const at = await middle(page, minute);
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.wheel(0, 120);
			expect(await chosen(page)).toBe('10:31');
			await page.raw.mouse.wheel(0, -120);
			expect(await chosen(page)).toBe('10:30');
			// The small steps of a trackpad add up to a row
			for (let step = 0; step < 4; step++) await page.raw.mouse.wheel(0, 12);
			expect(await chosen(page)).toBe('10:31');
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('move one row with each arrow, five with a page, and go to the other column with the ones of the side', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800 });
		const press = async (...keys: string[]) => {
			for (const key of keys) await page.raw.keyboard.press(key);
			return chosen(page);
		};
		try {
			await page.raw.locator(hour).focus();
			expect(await press('ArrowDown')).toBe('11:30');
			expect(await press('ArrowUp', 'ArrowUp')).toBe('09:30');
			expect(await press('ArrowRight', 'ArrowDown')).toBe('09:31');
			expect(await press('PageDown')).toBe('09:36');
			expect(await press('PageUp', 'ArrowLeft', 'PageUp')).toBe('04:31');
			expect(await press('End')).toBe('23:31');
			expect(await press('Home')).toBe('00:31');
			expect(await page.raw.textContent('#value')).toBe('00:31');
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('draw a ring in the band, only in the column that has the focus', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800 });
		const ring = (column: string) => page.raw.locator(column).evaluate((list) => getComputedStyle(list.parentElement!, '::after').outlineStyle);
		try {
			await page.raw.locator(hour).focus();
			await page.raw.keyboard.press('ArrowRight');
			expect([await ring(hour), await ring(minute)]).toEqual(['none', 'solid']);
			const inside = await page.raw.locator(minute).evaluate((list) => {
				const { top, height, left, right } = getComputedStyle(list.parentElement!, '::after');
				return [top, height, left, right];
			});
			expect(inside).toEqual(['122px', '40px', '2px', '2px']);
		} finally {
			await page.close();
		}
	});
});

describe('the minutes past the end of their hour', () => {
	it.each([
		['1', '04:59'],
		['5', '04:55'],
		['10', '04:50'],
		['15', '04:45'],
		['20', '04:40'],
		['30', '04:30']
	])('take the hour with them, on and back, every %s', async (step, value) => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { step, value } });
		try {
			await page.raw.locator(minute).focus();
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('05:00');
			expect(await page.raw.textContent('#value')).toBe('05:00');
			await page.raw.keyboard.press('ArrowUp');
			expect(await chosen(page)).toBe(value);
			expect(await page.raw.textContent('#value')).toBe(value);
			// The rows next to the band never end
			expect((await rows(page, minute)).every(Boolean)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([
		['1', '04:59'],
		['10', '04:50'],
		['20', '04:40']
	])('take it with them with the wheel too, on and back, every %s', async (step, value) => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { step, value } });
		try {
			const at = await middle(page, minute);
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.wheel(0, 120);
			expect(await chosen(page)).toBe('05:00');
			await page.raw.mouse.wheel(0, -120);
			expect(await chosen(page)).toBe(value);
			expect(await page.raw.textContent('#given')).toBe(`05:00 ${value}`);
		} finally {
			await page.close();
		}
	});

	it('go from the last hour to the first one, and back', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { value: '23:59' } });
		try {
			await page.raw.locator(minute).focus();
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('00:00');
			await page.raw.keyboard.press('ArrowUp');
			expect(await chosen(page)).toBe('23:59');
			expect(await page.raw.textContent('#given')).toBe('00:00 23:59');
		} finally {
			await page.close();
		}
	});

	it('go on through several hours without a stop', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { step: '30' } });
		try {
			await page.raw.locator(minute).focus();
			for (let step = 0; step < 7; step++) await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('14:00');
			// Always on, though a frame may skip a row
			const given = (await page.raw.textContent('#given'))!.split(' ');
			expect([given, given.at(-1)]).toEqual([[...given].sort(), '14:00']);
			// To the ends of the hour it is in, not to the ones of the next
			await page.raw.keyboard.press('End');
			expect(await chosen(page)).toBe('14:30');
			await page.raw.keyboard.press('Home');
			expect(await chosen(page)).toBe('14:00');
		} finally {
			await page.close();
		}
	});
});

describe('the hours past the last one', () => {
	it.each([
		['the whole day', {}, '23:00', ['21', '22', '23', '00', '01'], '00:00'],
		['its limits', { min: '09:00', max: '18:00' }, '18:00', ['16', '17', '18', '09', '10'], '09:00'],
		['five hours', { min: '09:00', max: '13:00' }, '13:00', ['11', '12', '13', '09', '10'], '09:00']
	])('go on with the first one of %s, and back', async (_, limits, value, seen, first) => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { ...limits, value } });
		try {
			expect(await rows(page, hour)).toEqual(seen);
			await page.raw.locator(hour).focus();
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe(first);
			expect((await rows(page, hour)).every(Boolean)).toBe(true);
			await page.raw.keyboard.press('ArrowUp');
			expect(await chosen(page)).toBe(value);
			expect(await page.raw.textContent('#value')).toBe(value);
		} finally {
			await page.close();
		}
	});

	it('have an end and a start when they are fewer than five, so none is seen twice', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { min: '09:00', max: '12:00', value: '09:00' } });
		try {
			expect(await rows(page, hour)).toEqual(['', '', '09', '10', '11']);
			await page.raw.locator(hour).focus();
			await page.raw.keyboard.press('ArrowUp');
			expect(await chosen(page)).toBe('09:00');
			for (let step = 0; step < 5; step++) await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('12:00');
			expect(await rows(page, hour)).toEqual(['10', '11', '12', '', '']);
		} finally {
			await page.close();
		}
	});
});

/** Which of the five minutes that are seen are faint. */
const off = (page: FixturePage) => page.raw.locator(minute).evaluate((list) => {
	const place = Math.round(list.scrollTop / 44);
	return [...list.querySelectorAll('.t-times-rows > *')].slice(place - 2, place + 3).map((row) => Number(getComputedStyle(row).opacity) < 1);
});

describe('the minutes at the limits', () => {
	it('do not go past them with the keys, and the ones out of them are faint', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { min: '09:15', max: '18:00', value: '17:58' } });
		const press = async (...keys: string[]) => {
			for (const key of keys) await page.raw.keyboard.press(key);
			return chosen(page);
		};
		try {
			await page.raw.locator(minute).focus();
			expect(await press('PageDown')).toBe('18:00');
			expect(await off(page)).toEqual([false, false, false, true, true]);
			expect(await press('ArrowDown', 'ArrowDown', 'End')).toBe('18:00');
			const out = await middle(page, minute, 1);
			await page.raw.mouse.click(out.x, out.y);
			expect(await chosen(page)).toBe('18:00');
			// The hour that follows the last one starts at the first time
			expect(await press('ArrowLeft', 'ArrowDown')).toBe('09:15');
			expect(await press('ArrowRight', 'ArrowUp', 'Home')).toBe('09:15');
			expect(await off(page)).toEqual([true, true, false, false, false]);
			expect(await page.raw.textContent('#value')).toBe('09:15');
		} finally {
			await page.close();
		}
	});

	it('come back to them when they are slid past them, and give no time out of them', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 768, height: 1024, touch: true, props: { min: '09:00', max: '18:00', value: '17:58' } });
		try {
			await slide(page, minute, 170);
			expect(await chosen(page)).toBe('18:00');
			const given = (await page.raw.textContent('#given'))!.split(' ');
			expect(given.at(-1)).toBe('18:00');
			expect(given.filter((one) => one > '18:00')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('come back too when the hour goes to the one of a limit', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { max: '18:20', value: '17:45' } });
		try {
			await page.raw.locator(hour).focus();
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('18:20');
			expect(await page.raw.textContent('#given')).toBe('18:20');
		} finally {
			await page.close();
		}
	});
});

describe('a time of the product that the columns do not offer', () => {
	it('is not changed: they are at the nearest one', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800, props: { min: '09:00', max: '18:00', step: '15', value: '20:07' } });
		try {
			expect(await chosen(page)).toBe('18:00');
			expect(await page.raw.textContent('#value')).toBe('20:07');
		} finally {
			await page.close();
		}
	});

});

describe('a schedule that crosses midnight', () => {
	const night = { min: '18:00', max: '02:00' };
	const open = (props: Record<string, string>) => openFixture('TimeColumnsFixture', { width: 1280, height: 800, props });

	it('has its hours one after another through midnight, and turns around at its ends', async () => {
		const page = await open({ ...night, value: '23:30' });
		try {
			expect(await rows(page, hour)).toEqual(['21', '22', '23', '00', '01']);
			await page.raw.locator(hour).focus();
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('00:30');
			expect(await page.attribute(hour, 'aria-valuenow')).toBe('0');
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('02:00');
			expect(await rows(page, hour)).toEqual(['00', '01', '02', '18', '19']);
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('18:00');
			expect(await rows(page, hour)).toEqual(['01', '02', '18', '19', '20']);
			await page.raw.keyboard.press('ArrowUp');
			expect(await chosen(page)).toBe('02:00');
			expect(await page.raw.textContent('#value')).toBe('02:00');
		} finally {
			await page.close();
		}
	});

	it('has a start and an end with fewer than five hours, counted across midnight', async () => {
		const page = await open({ min: '22:00', max: '01:00', value: '22:00' });
		try {
			expect(await rows(page, hour)).toEqual(['', '', '22', '23', '00']);
			await page.raw.locator(hour).focus();
			for (let step = 0; step < 5; step++) await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('01:00');
			expect(await rows(page, hour)).toEqual(['23', '00', '01', '', '']);
		} finally {
			await page.close();
		}
		const five = await open({ min: '22:00', max: '02:00', value: '22:00' });
		try {
			expect(await rows(five, hour)).toEqual(['01', '02', '22', '23', '00']);
		} finally {
			await five.close();
		}
	});

	it('keeps its minutes inside its two limits', async () => {
		const page = await open({ ...night, value: '01:58' });
		const press = async (...keys: string[]) => {
			for (const key of keys) await page.raw.keyboard.press(key);
			return chosen(page);
		};
		try {
			await page.raw.locator(minute).focus();
			expect(await press('PageDown')).toBe('02:00');
			expect(await off(page)).toEqual([false, false, false, true, true]);
			expect(await press('ArrowDown', 'PageDown', 'End')).toBe('02:00');
			expect(await press('ArrowLeft', 'ArrowDown')).toBe('18:00');
			expect(await press('ArrowRight', 'ArrowUp', 'PageUp', 'Home')).toBe('18:00');
			expect(await off(page)).toEqual([true, true, false, false, false]);
			const given = (await page.raw.textContent('#given'))!.split(' ');
			expect(given.filter((one) => one > '02:00' && one < '18:00')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('carries its minutes through midnight, and back', async () => {
		const page = await open({ ...night, value: '23:59' });
		try {
			await page.raw.locator(minute).focus();
			await page.raw.keyboard.press('ArrowDown');
			expect(await chosen(page)).toBe('00:00');
			await page.raw.keyboard.press('ArrowUp');
			expect(await chosen(page)).toBe('23:59');
			expect(await page.raw.textContent('#given')).toBe('00:00 23:59');
		} finally {
			await page.close();
		}
	});

	it.each([
		['03:00', '02:00'],
		['17:50', '18:00']
	])('is at its nearest time with one out of it, which is not changed: %s', async (value, near) => {
		const page = await open({ ...night, value });
		try {
			expect(await chosen(page)).toBe(near);
			expect(await page.raw.textContent('#value')).toBe(value);
		} finally {
			await page.close();
		}
	});
});
