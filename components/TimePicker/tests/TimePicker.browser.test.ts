import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** What is under the middle of the field. */
const under = () => {
	const { x, y, width, height } = document.querySelector('.t-affix')!.getBoundingClientRect();
	const at = document.elementFromPoint(x + width / 2, y + height / 2) as HTMLInputElement;
	return `${at.localName} ${at.type}`;
};

describe('TimePicker on a phone', () => {
	it.each([
		[390, 844],
		[844, 390]
	])('gives a real touch whole to the field of the device at %i by %i, which keeps the focus, and opens nothing of Telar', async (width, height) => {
		const page = await openFixture('TimePickerFixture', { width, height, touch: true });
		try {
			await page.raw.evaluate(() => {
				const heard: string[] = ((window as unknown as { heard: string[] }).heard = []);
				// Heard last, once everything of the page has had its say
				for (const type of ['pointerdown', 'touchstart', 'touchend', 'click']) {
					window.addEventListener(type, (event) => heard.push(`${type} ${(event.target as HTMLInputElement).type} ${event.defaultPrevented}`));
				}
			});
			await page.raw.tap('.t-affix');
			await page.raw.waitForFunction(() => (window as unknown as { heard: string[] }).heard.some((one) => one.startsWith('click')));
			expect(await page.raw.evaluate(() => (window as unknown as { heard: string[] }).heard)).toEqual(['pointerdown time false', 'touchstart time false', 'touchend time false', 'click time false']);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLInputElement).type)).toBe('time');
			await page.raw.waitForTimeout(400);
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it.each([
		[390, 844],
		[844, 390]
	])('leaves the touch to the field of the device at %i by %i, and its time is HH:MM', async (width, height) => {
		const page = await openFixture('TimePickerFixture', { width, height, touch: true, props: { cycle: '12' } });
		try {
			expect(await page.raw.evaluate(under)).toBe('input time');
			await page.raw.locator('#time').fill('17:05');
			expect(await page.raw.textContent('#value')).toBe('17:05');
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
			expect((await page.rect('#time')).height).toBe(52);
		} finally {
			await page.close();
		}
	});
});

describe('what a TimePicker opens by the size of what is touched', () => {
	it.each([
		[599, 900, 'time'],
		[600, 900, 'text'],
		[900, 599, 'time'],
		[900, 600, 'text']
	])('at %i by %i it is the field of type %s that is touched', async (width, height, type) => {
		const page = await openFixture('TimePickerFixture', { width, height, touch: true });
		try {
			await page.raw.waitForSelector(`#time[type="${type}"]`);
			await page.raw.tap('.t-affix');
			await page.raw.waitForFunction((type) => (document.activeElement as HTMLInputElement).type === type, type);
			await page.raw.waitForTimeout(400);
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(type === 'text' ? 1 : 0);
		} finally {
			await page.close();
		}
	});
});

describe('the box of a TimePicker', () => {
	it.each([
		['328', 176],
		['140', 140]
	])('in a place of %s measures %i', async (wide, measure) => {
		const page = await openFixture('TimePickerFixture', { width: 390, height: 844, touch: true, props: { wide, help: 'Entregamos de lunes a viernes en tu casa.' } });
		try {
			expect((await page.rect('#time')).width).toBe(measure);
			// What it says under it uses the room there is
			expect((await page.rect('.t-field')).width).toBe(Number(wide));
		} finally {
			await page.close();
		}
	});
});

describe('a time of the clock of the device that is not offered', () => {
	it('says why after the field is left and keeps its form, until one that is offered is chosen', async () => {
		const page = await openFixture('TimeFormFixture', { width: 390, height: 844, touch: true });
		const [sent, status] = ['#sent', '[role="status"]'].map((one) => () => page.raw.textContent(one));
		try {
			const field = page.raw.locator('#time[type="time"]');
			await page.raw.tap('.t-affix');
			await field.fill('10:20');
			expect(await status()).toBe('');
			await field.evaluate((one) => (one as HTMLElement).blur());
			await page.raw.waitForFunction(() => document.querySelector('[role="status"]')!.textContent !== '');
			expect([await status(), await field.getAttribute('aria-invalid')]).toEqual(['Los minutos van de 15 en 15', 'true']);
			await page.raw.click('#send');
			expect(await sent()).toBe('');
			await field.fill('10:45');
			await page.raw.click('#send');
			expect([await sent(), await status()]).toEqual(['10:45', '']);
		} finally {
			await page.close();
		}
	});
	it('takes a time after midnight of a schedule that crosses it, and says why of one out of it', async () => {
		const page = await openFixture('TimeFormFixture', { width: 390, height: 844, touch: true, props: { min: '18:00', max: '02:00' } });
		try {
			const field = page.raw.locator('#time[type="time"]');
			expect([await field.getAttribute('min'), await field.getAttribute('max')]).toEqual(['18:00', '02:00']);
			await field.fill('03:00');
			await page.raw.click('#send');
			expect([await page.raw.textContent('#sent'), await page.raw.textContent('[role="status"]')]).toEqual(['', 'Elige entre 18:00 y 02:00']);
			await field.fill('01:00');
			await page.raw.click('#send');
			expect([await page.raw.textContent('#sent'), await page.raw.textContent('[role="status"]')]).toEqual(['01:00', '']);
		} finally {
			await page.close();
		}
	});
});
