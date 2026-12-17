import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

/** The answers of the dialog, its content box and its message, as the person sees them at 390. */
async function read(answers: string) {
	const page = await openFixture('DialogFixture', { width: 390, height: 844, theme: behaviorThemes[0], props: { answers } });
	try {
		await page.raw.waitForSelector('.t-dialog');
		await page.raw.waitForTimeout(400);
		return await page.raw.evaluate(() => {
			const dialog = document.querySelector<HTMLElement>('.t-dialog')!;
			const style = getComputedStyle(dialog);
			const box = dialog.getBoundingClientRect();
			const content = { left: box.left + parseFloat(style.paddingLeft), right: box.right - parseFloat(style.paddingRight) };
			const message = dialog.querySelector('p')!.getBoundingClientRect();
			const buttons = [...dialog.querySelectorAll<HTMLElement>('button')].map((button) => {
				const at = button.getBoundingClientRect();
				return { text: button.textContent!.trim(), kind: [...button.classList].find((name) => name.startsWith('t-btn--'))!, left: at.left, right: at.right, top: at.top, width: Math.round(at.width) };
			});
			const top = Math.min(...buttons.map((button) => button.top));
			return { content, gap: Math.round(top - message.bottom), buttons };
		});
	} finally {
		await page.close();
	}
}

describe('the answers of a Dialog', () => {
	it('go side by side with the same width: the other answer at the left, the one that confirms at the right', async () => {
		const { content, buttons } = await read('pair');
		const [other, confirm] = buttons;
		expect([other.text, other.kind, confirm.text, confirm.kind]).toEqual(['Ahora no', 't-btn--secondary', 'Publicar', 't-btn--primary']);
		expect(other.width).toBe(confirm.width);
		expect(Math.round(other.top)).toBe(Math.round(confirm.top));
		expect(other.right).toBeLessThan(confirm.left);
		expect([Math.round(other.left), Math.round(confirm.right)]).toEqual([Math.round(content.left), Math.round(content.right)]);
	});

	it('confirm something destructive in the danger color with the other as secondary, both of the same width', async () => {
		const [other, confirm] = (await read('destructive')).buttons;
		expect([other.kind, confirm.kind]).toEqual(['t-btn--secondary', 't-btn--destructive']);
		expect(other.width).toBe(confirm.width);
	});

	it('stack at full width with the one that confirms on top when their labels do not fit side by side', async () => {
		const { content, buttons } = await read('long');
		const [other, confirm] = buttons;
		const full = Math.round(content.right - content.left);
		expect([other.width, confirm.width]).toEqual([full, full]);
		expect(confirm.top).toBeLessThan(other.top);
	});

	it('take the full width when there is only one', async () => {
		const { content, buttons } = await read('one');
		expect(buttons.map((button) => [button.text, button.width])).toEqual([['Entendido', Math.round(content.right - content.left)]]);
	});

	it('keep 24 under the message', async () => {
		expect((await read('pair')).gap).toBe(24);
	});
});
