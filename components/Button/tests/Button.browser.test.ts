import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('what a screen reader hears of a Button that cannot be used', () => {
	it('is its name, that it is disabled and why, after what the product says of it, and it does not answer', async () => {
		const page = await openFixture('ButtonHeardFixture', { width: 390, height: 844, theme: behaviorThemes[0] });
		try {
			// The accessible description is compared whole: the reason written under the button is not enough for it
			const heard = (name: string, disabled: boolean, description: string) => page.raw.getByRole('button', { name, disabled, description, exact: true }).count();
			expect(await heard('Eliminar', true, 'Tiene 3 elementos.')).toBe(1);
			expect(await heard('Publicar', true, 'Se guarda como borrador. Falta el precio.')).toBe(1);
			expect(await heard('Guardar', false, '')).toBe(1);
			for (const name of ['Eliminar', 'Publicar']) {
				const box = (await page.raw.getByRole('button', { name, exact: true }).boundingBox())!;
				await page.raw.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
			}
			expect(await page.raw.textContent('#taps')).toBe('0');
			await page.raw.getByRole('button', { name: 'Guardar', exact: true }).click();
			expect(await page.raw.textContent('#taps')).toBe('1');
		} finally {
			await page.close();
		}
	});
});

describe('a Button that waits', () => {
	const CASES = ['normal', 'longer', 'shorter', 'small', 'text', 'icon', 'same', 'same-small', 'same-icon', 'pair', 'pair-same', 'bottom'];
	/** The wait of a button without the word of its product says its own label. */
	const WORDS: Record<string, string> = { normal: 'Guardando', longer: 'Procesando el pago', shorter: 'Guardando', small: 'Aceptando', text: 'Reintentando', icon: 'Agregando', same: 'Eliminar', 'same-small': 'Enviar', 'same-icon': 'Subir', pair: 'Eliminando', 'pair-same': 'Eliminar todo', bottom: 'Enviando' };
	const open = (options: Parameters<typeof openFixture>[1] = {}) => openFixture('ButtonWaitFixture', { width: 390, height: 1200, theme: behaviorThemes[0], ...options });

	interface Look {
		at: number;
		busy: boolean;
		/** The box of the button and the place of what is beside it. */
		box: string;
		label: number;
		wait: number;
	}

	/**
	 * Starts or ends the wait of every button and looks at them in each frame, until every one shows only what it has to. What fades is
	 * stopped when the button changes and goes 30 ms of its own time at each frame, so a slow machine sees it on its way.
	 */
	const frames = (page: FixturePage, on: boolean) =>
		page.raw.evaluate(
			({ on, cases }) =>
				new Promise<Record<string, Look[]>>((resolve, reject) => {
					const seen: Record<string, Look[]> = Object.fromEntries(cases.map((id) => [id, []]));
					const opacity = (one: Element | null | undefined) => (one && getComputedStyle(one).visibility !== 'hidden' ? Number(getComputedStyle(one).opacity) : 0);
					const gone = new Map<Animation, number>();
					const fades = () => document.getAnimations().filter((one) => Number.isFinite(one.effect!.getComputedTiming().endTime));
					const changes = new MutationObserver(() => fades().forEach((one) => one.pause()));
					changes.observe(document, { subtree: true, childList: true, attributes: true });
					const from = performance.now();
					const look = () => {
						for (const one of fades()) {
							one.pause();
							gone.set(one, (gone.get(one) ?? 0) + 30);
							if (gone.get(one)! < Number(one.effect!.getComputedTiming().endTime)) one.currentTime = gone.get(one)!;
							else one.finish();
						}
						const at = performance.now() - from;
						let rest = true;
						for (const id of cases) {
							const button = document.querySelector(`#${id} .t-btn`)!;
							const beside = document.querySelector(`#${id} .beside`);
							const { left, top, width, height } = button.getBoundingClientRect();
							const next = beside?.getBoundingClientRect();
							const wait = button.querySelector('.t-btn-wait');
							const label = wait ? opacity(wait.previousElementSibling) : button.matches('.is-busy') ? 0 : 1;
							const one = { at, busy: button.matches('.is-busy'), box: [left, top, width, height, next?.left, next?.top].join(' '), label, wait: opacity(wait) };
							seen[id].push(one);
							if (on ? one.wait !== 1 : one.label !== 1) rest = false;
						}
						if (rest) {
							changes.disconnect();
							for (const one of fades()) one.finish();
							resolve(seen);
						}
						else if (at > 5000) reject(new Error(`not at rest: ${JSON.stringify(cases.map((id) => [id, seen[id].at(-1)]))}`));
						else requestAnimationFrame(look);
					};
					look();
					(window as unknown as { wait: (on: boolean) => void }).wait(on);
				}),
			{ on, cases: CASES }
		);

	it('neither changes its size nor moves what is beside it, in any frame, when the wait starts and when it ends', async () => {
		const page = await open();
		try {
			const [starts, ends] = [await frames(page, true), await frames(page, false)];
			for (const id of CASES) {
				expect(starts[id].length).toBeGreaterThan(5);
				expect([...new Set([...starts[id], ...ends[id]].map((one) => one.box))], id).toHaveLength(1);
			}
		} finally {
			await page.close();
		}
	});

	it('leaves two buttons side by side in a dialog of a phone', async () => {
		const page = await open();
		try {
			for (const id of ['pair', 'pair-same']) {
				const tops = () => page.raw.locator(`#${id} .t-btn`).evaluateAll((all) => all.map((one) => one.getBoundingClientRect().top));
				const before = await tops();
				expect(before[0], id).toBe(before[1]);
				await frames(page, true);
				expect(await tops(), id).toEqual(before);
				await frames(page, false);
			}
		} finally {
			await page.close();
		}
	});

	it('takes its text out first and then brings the wait in, and back, and never shows one over the other', async () => {
		const page = await open();
		try {
			const [starts, ends] = [await frames(page, true), await frames(page, false)];
			for (const id of CASES) {
				expect([...starts[id], ...ends[id]].filter((one) => one.label > 0 && one.wait > 0), id).toEqual([]);
				// Each one fades: neither changes at once
				for (const [seen, face] of [[starts, 'label'], [starts, 'wait'], [ends, 'wait'], [ends, 'label']] as const) expect(seen[id].some((one) => one[face] > 0 && one[face] < 1), `${id}, ${face}`).toBe(true);
				// Nothing is seen of a wait before 300 ms
				expect(starts[id].filter((one) => one.at < 295 && (one.busy || one.wait > 0 || one.label < 1)), id).toEqual([]);
			}
		} finally {
			await page.close();
		}
	});

	it('puts the ring and the word inside the button, 4 apart', async () => {
		const page = await open();
		try {
			await frames(page, true);
			for (const id of CASES) {
				const { button, ring, word } = await page.raw.locator(`#${id} .t-btn`).first().evaluate((one) => {
					const wait = one.querySelector('.t-btn-wait')!;
					// The ring turns: its box is the one it has when it is still
					const spin = wait.querySelector<HTMLElement>('.t-spin')!;
					spin.style.animation = 'none';
					const range = document.createRange();
					range.setStartAfter(spin);
					range.setEndAfter(wait.lastChild!);
					const side = ({ left, right }: DOMRect) => ({ left, right });
					return { button: side(one.getBoundingClientRect()), ring: side(spin.getBoundingClientRect()), word: side(range.getBoundingClientRect()) };
				});
				expect(word.left - ring.right, id).toBeCloseTo(4, 0);
				expect(ring.left - button.left, id).toBeGreaterThanOrEqual(2);
				expect(button.right - word.right, id).toBeGreaterThanOrEqual(2);
			}
		} finally {
			await page.close();
		}
	});

	it('keeps the focus, does not act again, and a screen reader hears that it is busy', async () => {
		const page = await open();
		try {
			const button = page.raw.locator('#normal .t-btn');
			await button.focus();
			await frames(page, true);
			expect(await button.evaluate((one) => one === document.activeElement)).toBe(true);
			expect(await page.raw.locator('#normal').getByRole('button', { name: 'Guardando', exact: true }).getAttribute('aria-busy')).toBe('true');
			await page.raw.keyboard.press('Enter');
			await page.raw.keyboard.press('Space');
			const box = (await button.boundingBox())!;
			await page.raw.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
			expect(await page.raw.textContent('#taps')).toBe('0');
		} finally {
			await page.close();
		}
	});

	it('does not send its form again, from the button nor from a field', async () => {
		const page = await open();
		try {
			await frames(page, true);
			await page.raw.locator('#form .t-btn').focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.locator('#field').focus();
			await page.raw.keyboard.press('Enter');
			expect(await page.raw.textContent('#sent')).toBe('0');
			await frames(page, false);
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => page.raw.textContent('#sent')).toBe('1');
		} finally {
			await page.close();
		}
	});

	it('is heard with one word at a time: its label at rest and its wait while it waits', async () => {
		const page = await open();
		try {
			const names = async () => Object.fromEntries(await Promise.all(CASES.map(async (id) => [id, (await page.raw.locator(`#${id} .t-btn`).first().ariaSnapshot()).match(/"(.*?)"/)?.[1]])));
			const rest = await names();
			expect(rest).toMatchObject({ normal: 'Guardar', shorter: 'Guardar todos los cambios', same: 'Eliminar', bottom: 'Continuar' });
			await frames(page, true);
			expect(await names()).toEqual(WORDS);
			await frames(page, false);
			expect(await names()).toEqual(rest);
		} finally {
			await page.close();
		}
	});

	it('stands still with less motion, and still says that it waits', async () => {
		const page = await open({ reducedMotion: true });
		try {
			await frames(page, true);
			expect(await page.raw.locator('.case .t-spin').evaluateAll((all) => [...new Set(all.map((one) => getComputedStyle(one).animationName))])).toEqual(['none']);
		} finally {
			await page.close();
		}
	});
});

describe('a button with an icon that waits with the same label', () => {
	it.each(['same-icon', 'icon'])('has its ring in the place of its icon, not next to it: %s', async (id) => {
		const page = await openFixture('ButtonWaitFixture', { width: 390, height: 1000 });
		try {
			await page.raw.evaluate(() => (window as unknown as { wait: (on: boolean) => void }).wait(true));
			await page.raw.waitForSelector(`#${id} .t-btn.is-busy`);
			await page.settled();
			const seen = await page.raw.locator(`#${id} .t-btn :is(.t-ico, .t-spin)`).evaluateAll((all) => all.filter((one) => one.checkVisibility({ visibilityProperty: true })).map((one) => one.classList[0]));
			expect(seen).toEqual(['t-spin']);
		} finally {
			await page.close();
		}
	});
});
