import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import SwitchFormFixture from '../../../tests/browser/fixtures/SwitchFormFixture.svelte';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

describe('Switch in a form', () => {
	it('is sent with its name while it is on, and nothing while it is off or cannot be touched', async () => {
		const page = await openFixture('SwitchFormFixture');
		try {
			const sent = () => page.evaluate<string>(`JSON.stringify([...new FormData(document.getElementById('form'))])`);
			expect(await sent()).toBe('[["avisos","on"]]');
			await page.raw.getByText('Perfil visible').click();
			await page.raw.getByText('Recibir avisos').click();
			expect(await sent()).toBe('[["visible","on"]]');
			expect(await page.raw.textContent('#value')).toBe('false true');
		} finally {
			await page.close();
		}
	});

	it('is touched and sent without JavaScript too', async () => {
		const { body } = render(SwitchFormFixture);
		expect(await sentWithoutScript(body, (page) => page.getByText('Perfil visible').click())).toEqual([['avisos', 'on'], ['visible', 'on']]);
	});

	it('goes back with its form to how the page came, and tells the product', async () => {
		const page = await openFixture('SwitchFormFixture');
		try {
			await page.raw.getByText('Perfil visible').click();
			await page.evaluate(`document.getElementById('form').reset()`);
			await expect.poll(() => page.raw.locator('#visible').isChecked()).toBe(false);
			expect((await page.raw.textContent('#value'))!.split(' ')[1]).toBe('false');
		} finally {
			await page.close();
		}
	});
});

for (const theme of behaviorThemes) {
	describe(`Switch in a group (${theme})`, () => {
		it('shares it with others, with a line between them, its second line under its name and in gray when it cannot be touched', async () => {
			const page = await openFixture('SwitchFormFixture', { theme });
			try {
				const rows = await page.raw.locator('.t-group > .t-line').evaluateAll((all) => all.map((row) => ({ line: getComputedStyle(row).backgroundImage !== 'none', color: getComputedStyle(row).color })));
				expect(rows.map((row) => row.line)).toEqual([false, true, true]);
				const muted = (await page.style('.t-line small', ['color'])).color;
				expect(rows.map((row) => row.color === muted)).toEqual([false, false, true]);
				const [name, more] = [await page.rect('.t-line > span'), await page.rect('.t-line small')];
				expect([more.left, more.top - name.top]).toEqual([name.left, 24]);
			} finally {
				await page.close();
			}
		});
	});
}
