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

describe('a Switch that is pressed while an error comes in or goes away', () => {
	const ERROR = 'No se guardó porque se perdió la conexión. Prueba otra vez.';
	type Page = Awaited<ReturnType<typeof openFixture>>;
	const say = (page: Page, error?: string) => page.raw.evaluate((error) => void window.dispatchEvent(new CustomEvent('wrong', { detail: error })), error);
	const line = async (page: Page) => (await page.rect('.t-line')).height;

	// An error of two lines moves the switch of its line 19 and the one under it 38. When the error changes against the press, and how long the press lasts, in ms
	it.each([
		['goes away', '#mail', 30, 0, 250],
		['goes away', '#phone', 30, 0, 250],
		['goes away', '#phone', 16, -100, 250],
		['comes in', '#phone', 16, 0, 250],
		['comes in', '#phone', 16, 60, 120],
		['comes in', '#phone', 2, -30, 100]
	])('keeps the click: it %s, %s is pressed %i under its top, the error changes at %i and the press lasts %i', async (how, control, down, at, lasts) => {
		const page = await openFixture('SwitchPressFixture', { props: how === 'goes away' ? { error: ERROR } : {} });
		try {
			const next = how === 'goes away' ? undefined : ERROR;
			const box = await page.rect(control);
			const before = await line(page);
			await page.raw.mouse.move((box.left + box.right) / 2, box.top + down);
			if (at <= 0) {
				await say(page, next);
				await page.raw.waitForTimeout(-at);
			}
			// Where it was when it was pressed: from there on it stays, until the release
			await page.raw.evaluate((control) => {
				const place = () => document.querySelector(control)!.getBoundingClientRect().top;
				addEventListener('pointerdown', () => {
					const w = window as unknown as { __moved: number };
					const start = place();
					w.__moved = 0;
					let pressing = true;
					addEventListener('pointerup', () => (pressing = false), true);
					const look = () => {
						if (!pressing) return;
						w.__moved = Math.max(w.__moved, Math.abs(place() - start));
						requestAnimationFrame(look);
					};
					look();
				});
			}, control);
			await page.raw.mouse.down();
			if (at > 0) {
				await page.raw.waitForTimeout(at);
				await say(page, next);
			}
			await page.raw.waitForTimeout(lasts - Math.max(at, 0));
			await page.raw.mouse.up();
			expect({ clicked: await page.raw.locator(control).isChecked(), moved: await page.evaluate(() => (window as unknown as { __moved: number }).__moved) }).toEqual({ clicked: true, moved: 0 });
			// And what waited ends as the product said
			await expect.poll(() => line(page)).toBe(before + (next ? 38 : -38));
			await expect.poll(() => page.raw.locator('.t-line-error').first().textContent()).toBe(next ?? '');
		} finally {
			await page.close();
		}
	});

	it('says the last word of the product when it changed more than once under the press', async () => {
		const page = await openFixture('SwitchPressFixture');
		try {
			await page.raw.mouse.move(5, 400);
			await page.raw.mouse.down();
			await say(page, 'Uno.');
			await say(page, 'Dos.');
			await page.settled();
			expect(await page.raw.locator('.t-line-error').first().textContent()).toBe('');
			await page.raw.mouse.up();
			await expect.poll(() => page.raw.locator('.t-line-error').first().textContent()).toBe('Dos.');
		} finally {
			await page.close();
		}
	});

	it('takes the error away at once when nobody is pressing, and with a tap', async () => {
		const page = await openFixture('SwitchPressFixture', { touch: true, props: { error: ERROR } });
		try {
			const on = () => page.raw.evaluate(() => document.querySelector('.t-line-error')!.classList.contains('is-on'));
			const now = (error?: string) => page.raw.evaluate(async (error) => {
				window.dispatchEvent(new CustomEvent('wrong', { detail: error }));
				await Promise.resolve();
				await Promise.resolve();
				return document.querySelector('.t-line-error')!.classList.contains('is-on');
			}, error);
			expect([await now(), await now(ERROR)]).toEqual([false, true]);
			await page.raw.tap('#phone');
			expect([await page.raw.locator('#phone').isChecked(), await on(), await now()]).toEqual([true, true, false]);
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
