import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import SwitchErrorFixture from '../../../tests/browser/fixtures/SwitchErrorFixture.svelte';
import SwitchFormFixture from '../../../tests/browser/fixtures/SwitchFormFixture.svelte';
import StartsOnFixture from '../../../tests/browser/fixtures/StartsOnFixture.svelte';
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

	it.each(['mounted', 'drawn by the server'])('goes back with its form to on when it came on, untouched and after each change, also when it is not bound (%s)', async (how) => {
		const drawn = how === 'mounted' ? '' : render(StartsOnFixture).body;
		const page = await openFixture('StartsOnFixture', { prepare: (page) => page.addInitScript((drawn) => void ((window as unknown as { __drawn: string }).__drawn = drawn), drawn) });
		try {
			const sent = () => page.raw.evaluate((names) => { const form = new FormData(document.querySelector<HTMLFormElement>('#form')!); return names.filter((name) => form.has(name)); }, ['interruptor', 'interruptor-suelto']);
			const held = async () => JSON.parse((await page.raw.textContent('#value'))!)[1];
			const reset = async () => {
				await page.evaluate(`document.getElementById('form').reset()`);
				await page.raw.waitForTimeout(50);
			};
			await reset();
			expect([await sent(), await held()]).toEqual([['interruptor', 'interruptor-suelto'], true]);
			for (const time of ['first', 'second']) {
				for (const name of ['interruptor', 'interruptor-suelto']) await page.raw.click(`[name="${name}"]`);
				expect([await sent(), await held()], time).toEqual([[], false]);
				await reset();
				expect([await sent(), await held()], time).toEqual([['interruptor', 'interruptor-suelto'], true]);
			}
		} finally {
			await page.close();
		}
	});
});

describe('the error of a Switch in a real page', () => {
	it('stretches its line when the product says it, and leaves it as it was when it is taken away, with nothing left to read', async () => {
		const page = await openFixture('SwitchErrorFixture');
		try {
			const height = async () => (await page.rect('.t-line')).height;
			const before = await height();
			await page.raw.click('#fail');
			await page.settled();
			expect(await height()).toBe(before + 20);
			expect(await page.raw.locator('.t-line').first().ariaSnapshot()).toContain('switch "Recibir avisos"');
			await page.raw.click('#fix');
			await expect.poll(async () => [await height(), await page.raw.locator('.t-line-error').first().textContent()]).toEqual([before, '']);
		} finally {
			await page.close();
		}
	});

	it('leaves nothing to read with less motion either', async () => {
		const page = await openFixture('SwitchErrorFixture', { reducedMotion: true });
		try {
			await page.raw.click('#fail');
			await page.settled();
			await page.raw.click('#fix');
			await expect.poll(() => page.raw.locator('.t-line-error').first().textContent()).toBe('');
		} finally {
			await page.close();
		}
	});

	it('is seen as the server draws it, without JavaScript', async () => {
		const { body } = render(SwitchErrorFixture, { props: { error: 'No se guardó.' } });
		await sentWithoutScript(body, async (page) => {
			expect(await page.getByText('No se guardó.').isVisible()).toBe(true);
		});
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
