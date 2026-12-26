import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const sent = (page: FixturePage) => page.raw.textContent('#sent');
const wrong = (page: FixturePage, id: string) => page.raw.locator(`${id} .t-help--error`).count();
const settle = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => setTimeout(done, 50)));

/** Takes the pointer to the middle of something, and presses it. */
async function press(page: FixturePage, selector: string) {
	const box = await page.rect(selector);
	await page.raw.mouse.move(box.left + 20, (box.top + box.bottom) / 2);
	await page.raw.mouse.down();
	await settle(page);
}

describe('a field that is left by pressing a button under it', () => {
	it.each([
		['Field', '#text', 'input'],
		['TextArea', '#area', 'textarea']
	])('says its error after the click, which sends the form (%s)', async (_, form, control) => {
		const page = await openFixture('LeaveFixture');
		try {
			await page.raw.click(`${form} ${control}`);
			await page.raw.keyboard.type('x');
			await press(page, `${form} button`);
			expect(await wrong(page, form)).toBe(0);
			await page.raw.mouse.up();
			await settle(page);
			expect(await sent(page)).toBe(`${form.slice(1)} `);
			expect(await wrong(page, form)).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('tries to send a number that cannot be read, and goes back to it with its error', async () => {
		const page = await openFixture('LeaveFixture');
		try {
			await page.raw.click('#number input');
			await page.raw.keyboard.type('12,50');
			await page.raw.evaluate(() => document.addEventListener('invalid', () => (document.title = 'refused'), true));
			await press(page, '#number button');
			await page.raw.mouse.up();
			await settle(page);
			expect([await page.raw.title(), await sent(page), await wrong(page, '#number')]).toEqual(['refused', '', 1]);
			expect(await page.raw.evaluate(() => document.activeElement === document.querySelector('#number input'))).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([
		['Field', '#text', 'input'],
		['TextArea', '#area', 'textarea']
	])('says it at once with Tab, and on release when what is pressed is no button or the press is cancelled (%s)', async (_, form, control) => {
		const page = await openFixture('LeaveFixture');
		try {
			await page.raw.click(`${form} ${control}`);
			await page.raw.keyboard.press('Tab');
			expect(await wrong(page, form)).toBe(1);
		} finally {
			await page.close();
		}
		for (const how of ['release', 'cancel']) {
			const other = await openFixture('LeaveFixture');
			try {
				await other.raw.click(`${form} ${control}`);
				await press(other, '#sent');
				if (how === 'release') await other.raw.mouse.up();
				else await other.raw.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })));
				await settle(other);
				expect(await wrong(other, form), how).toBe(1);
			} finally {
				await other.close();
			}
		}
	});

	it('says nothing when the button it was left for empties it', async () => {
		const page = await openFixture('LeaveFixture');
		try {
			await page.raw.click('#saved input');
			await press(page, '#saved button');
			await page.raw.mouse.up();
			await settle(page);
			expect([await page.raw.inputValue('#saved input'), await wrong(page, '#saved')]).toEqual(['', 0]);
		} finally {
			await page.close();
		}
	});

	it('sends the form with a tap too', async () => {
		const page = await openFixture('LeaveFixture', { touch: true });
		try {
			await page.raw.tap('#text input');
			await page.raw.tap('#text button');
			await settle(page);
			expect([await sent(page), await wrong(page, '#text')]).toEqual(['text ', 1]);
		} finally {
			await page.close();
		}
	});

	it('leaves nothing listening when it is taken away', async () => {
		const page = await openFixture('LeaveFixture');
		try {
			await page.raw.evaluate(() => {
				const w = window as unknown as { kept: number };
				w.kept = 0;
				const remove = window.removeEventListener;
				window.removeEventListener = function (this: Window, ...all: Parameters<typeof remove>) {
					if (/^(pointer|mouse|drag|key)/.test(String(all[0]))) w.kept++;
					return remove.apply(window, all);
				} as typeof remove;
			});
			await page.raw.click('#hide');
			expect(await page.raw.evaluate(() => (window as unknown as { kept: number }).kept)).toBe(8);
		} finally {
			await page.close();
		}
	});
});

describe('a press whose release is never heard', () => {
	/** Focuses the field without another press, which would end the first. */
	const focus = (page: FixturePage) => page.raw.locator('#text input').evaluate((one: HTMLInputElement) => one.focus());

	it.each(['Tab', 'pointermove', 'dragend'])('does not keep the error of a field from being said (%s)', async (how) => {
		const page = await openFixture('LeaveFixture');
		try {
			await page.raw.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, buttons: 1 })));
			await focus(page);
			if (how === 'Tab') await page.raw.keyboard.press('Tab');
			else {
				await page.raw.evaluate((type) => document.body.dispatchEvent(type === 'dragend' ? new DragEvent(type, { bubbles: true }) : new PointerEvent(type, { bubbles: true, buttons: 0 })), how);
				await page.raw.locator('#text input').blur();
			}
			await settle(page);
			expect(await wrong(page, '#text')).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('says the error of a field after a link was dragged', async () => {
		const page = await openFixture('LeaveFixture');
		try {
			await page.raw.evaluate(() => document.addEventListener('dragend', () => (document.title = 'dragged'), true));
			const link = await page.rect('#link');
			await page.raw.mouse.move(link.left + 10, link.top + 8);
			await page.raw.mouse.down();
			await page.raw.mouse.move(link.left + 40, link.top - 40, { steps: 5 });
			await page.raw.mouse.move(link.left + 60, link.top - 80, { steps: 5 });
			await page.raw.mouse.up();
			await settle(page);
			expect(await page.raw.title()).toBe('dragged');
			await focus(page);
			await page.raw.locator('#text input').blur();
			await settle(page);
			expect(await wrong(page, '#text')).toBe(1);
		} finally {
			await page.close();
		}
	});
});
