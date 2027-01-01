import { afterAll, describe, expect, it } from 'vitest';
import { during } from '../../../tests/browser/during';
import { closeHarness, currentEngine, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('ChipGroupFixture', { ...options, props });
const widths = [['a phone', 390], ['a computer', 1280]] as const;
const x = (page: FixturePage, label: string) => page.raw.getByRole('button', { name: `Quitar ${label}`, exact: true });
const labels = (page: FixturePage) => page.raw.locator('.t-chip-label').allInnerTexts();
/** Calls what the fixture leaves in the window for the product to do by itself. */
const call = (page: FixturePage, name: string, ...given: unknown[]) => page.raw.evaluate(([name, given]) => void (window as unknown as Record<string, (...given: unknown[]) => void>)[name as string](...(given as unknown[])), [name, given] as const);
const change = (page: FixturePage, next: string[]) => page.raw.evaluate((next) => (window as unknown as { change: (next: string[]) => void }).change(next), next);
/** What has the focus, as a person would say it. */
const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.id ?? document.activeElement!.tagName);
/** The chips that are still to go have gone, and the rest are in their place. */
const gone = async (page: FixturePage) => {
	await page.raw.waitForFunction(() => !document.querySelector('.t-chip[inert]'));
	await page.settled();
};
const places = (page: FixturePage) =>
	page.raw.locator('.t-chip').evaluateAll((all) => {
		const { left, top } = all[0].parentElement!.getBoundingClientRect();
		return all.map((one) => one.getBoundingClientRect()).map((box) => ({ left: box.left - left, top: box.top - top, right: box.right - left, bottom: box.bottom - top }));
	});

/** Drags the row with a finger, or turns the wheel over it, to its end. */
async function slide(page: FixturePage, finger: boolean) {
	const row = (await page.raw.locator('.t-chips').boundingBox())!;
	const [across, down] = [row.x + row.width - 40, row.y + row.height / 2];
	// The WebKit of these tests has neither wheel nor touch that slides on a phone: there it is moved by script, and by the wheel on a computer
	if (finger && currentEngine() === 'webkit') return page.raw.locator('.t-chips').evaluate((one) => void (one.scrollLeft = one.scrollWidth));
	if (!finger) {
		await page.raw.mouse.move(across, down);
		await page.raw.mouse.wheel(2000, 0);
		return;
	}
	for (let at = 0; at < 4; at++) await page.swipe({ x: across, y: down }, { x: row.x + 10, y: down });
}

describe('ChipGroup, as it arranges its chips', () => {
	it.each([
		['default', 40, 8],
		['small', 32, 12]
	] as const)('goes down to another line when they do not fit, 8 apart and %s ones %i tall with %i between lines', async (size, height, between) => {
		for (const kind of ['remove', 'filter'] as const)
			for (const [, width] of widths) {
				const page = await open({ kind, size }, { width, touch: width < 720 });
				try {
					const all = await places(page);
					const lines = [...new Set(all.map(({ top }) => top))];
					expect(lines).toEqual([0, height + between]);
					for (const [at, one] of all.entries()) {
						expect(one.right).toBeLessThanOrEqual(328);
						if (at && one.top === all[at - 1].top) expect(one.left - all[at - 1].right).toBeCloseTo(8, 1);
					}
				} finally {
					await page.close();
				}
			}
	});

	it.each([['remove', 'default'], ['remove', 'small'], ['filter', 'default'], ['filter', 'small']] as const)('gives each one its own 44, that no neighbor takes, at its side or in the next line: %s, %s', async (kind, size) => {
		const page = await open({ kind, size, list: 'Uno,Dos,Tres,Cuatro,Cinco,Seis,Siete,Ocho,Nueve,Diez,Once,Doce', wide: '240' });
		try {
			const found = await page.raw.evaluate(() =>
				[...document.querySelectorAll('.t-chips button')].map((one) => {
					const box = one.getBoundingClientRect();
					const [across, down] = [box.left + box.width / 2, box.top + box.height / 2];
					const is = (dx: number, dy: number) => one.contains(document.elementFromPoint(across + dx, down + dy));
					return [is(0, -21), is(0, 21), is(-21, 0), is(21, 0)];
				})
			);
			expect(found).toEqual(Array(12).fill([true, true, true, true]));
		} finally {
			await page.close();
		}
	});

	it('cuts a chip wider than the group, that never goes past its edge', async () => {
		const page = await open({ list: 'Uno,Papelería para la próxima semana en la sucursal,Dos', wide: '200' });
		try {
			const all = await places(page);
			expect(all[1]).toMatchObject({ left: 0, right: 200 });
			expect(all.map(({ top }) => top)).toEqual([0, 48, 96]);
		} finally {
			await page.close();
		}
	});

	it.each(widths)('slides sideways in one line when it is asked for, from edge to edge of its margin and with nothing cut above or below, on %s', async (_, width) => {
		for (const size of ['default', 'small'] as const) {
			const page = await open({ kind: 'filter', scroll: 'yes', size, list: 'Activos,En pausa,Agotados,Con foto,Sin precio,Nuevos,De temporada' }, { width, touch: width < 720 });
			try {
				const [room, row] = [await page.rect('#room'), await page.rect('.t-chips')];
				expect([row.left, row.right]).toEqual([room.left - 16, room.right + 16]);
				expect(new Set((await places(page)).map(({ top }) => top)).size).toBe(1);
				// As tall in the page as its 44 of touch, or less with small ones, and no scroll up or down
				expect(room.height).toBe(size === 'small' ? 36 : 44);
				const scrolls = await page.raw.locator('.t-chips').evaluate((one) => ({ side: one.scrollWidth > one.clientWidth, down: one.scrollHeight - one.clientHeight, page: document.documentElement.scrollWidth - innerWidth }));
				expect(scrolls).toEqual({ side: true, down: 0, page: 0 });
				const first = page.raw.locator('.t-chip').first();
				const reach = await first.evaluate((one) => {
					const box = one.getBoundingClientRect();
					const at = (y: number) => one.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2 + y));
					return [at(-21.5), at(21.5)];
				});
				expect(reach).toEqual([true, true]);
				// The ring of the keyboard, 3.5 around, fits in it
				expect((await first.boundingBox())!.y - row.top).toBeGreaterThanOrEqual(3.5);
				// It is moved by the person, and the last one keeps the margin at the end
				await slide(page, width < 720);
				await expect.poll(() => page.raw.locator('.t-chips').evaluate((one) => one.scrollWidth - one.clientWidth - one.scrollLeft)).toBeLessThan(1);
				expect(Math.round(row.right - (await page.raw.locator('.t-chip').last().boundingBox().then((box) => box!.x + box!.width)))).toBe(16);
			} finally {
				await page.close();
			}
		}
	});
});

describe('ChipGroup when one is removed', () => {
	/**
	 * Follows the chips from the touch until they rest: where each one is, by its text, and how much of it is seen. What moves goes
	 * 16 ms of its own time at each frame, so a slow machine sees the whole way, and not only the few frames it could draw.
	 */
	type Shot = Record<string, { left: number; top: number; seen: number }>;
	const film = async (page: FixturePage, label: string) => {
		const frames = await page.raw.evaluate(async (label) => {
			const read = ((window as unknown as { __read: () => Shot }).__read = () => Object.fromEntries([...document.querySelectorAll<HTMLElement>('.t-chip')].map((one) => [one.querySelector('.t-chip-label')!.textContent!, { left: one.getBoundingClientRect().left, top: one.getBoundingClientRect().top, seen: Number(getComputedStyle(one).opacity) }])));
			const frames = [read()];
			document.querySelector<HTMLElement>(`[aria-label="Quitar ${label}"]`)!.click();
			do {
				await new Promise((done) => requestAnimationFrame(done));
				for (const one of document.querySelector('.t-chips')!.getAnimations({ subtree: true })) {
					one.pause();
					const next = Number(one.currentTime) + 16;
					if (next < Number(one.effect!.getComputedTiming().endTime)) one.currentTime = next;
					else one.finish();
				}
				frames.push(read());
			} while (document.querySelector('.t-chip[inert]') || document.querySelector('.t-chips')!.getAnimations({ subtree: true }).length);
			return frames;
		}, label);
		// And once nothing is left that could move them
		await page.quiet();
		return [...frames, await page.raw.evaluate(() => (window as unknown as { __read: () => Shot }).__read())];
	};

	it.each(widths)('fades it in its place, and then the rest slide to theirs from where they were, on %s', async (_, width) => {
		const page = await open({ list: 'Uno,Dos,Tres,Cuatro,Cinco,Seis,Siete' }, { width, touch: width < 720 });
		try {
			const frames = await film(page, 'Dos');
			const [start, end] = [frames[0], frames.at(-1)!];
			expect(Object.keys(end)).toEqual(['Uno', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete']);
			const fading = frames.filter((one) => one.Dos);
			// While it fades nothing moves, and it is only less and less seen
			for (const one of fading) for (const name of Object.keys(start)) expect([one[name].left, one[name].top]).toEqual([start[name].left, start[name].top]);
			const seen = fading.map((one) => one.Dos.seen);
			expect(seen).toEqual([...seen].sort((a, b) => b - a));
			expect(seen.at(-1)).toBeLessThan(0.7);
			// Then the next one takes its place, and Cuatro goes up a line: each frame nearer, never past it
			const after = frames.slice(fading.length);
			expect(end.Tres).toEqual(start.Dos);
			expect(end.Cuatro.top).toBe(start.Uno.top);
			const away = (name: string) => after.map((one) => Math.round(Math.hypot(one[name].left - end[name].left, one[name].top - end[name].top) * 100) / 100);
			for (const name of ['Tres', 'Cuatro']) {
				const way = away(name);
				expect(way[0], name).toBeGreaterThan(0);
				expect(way[0], name).toBeLessThanOrEqual(Math.hypot(start[name].left - end[name].left, start[name].top - end[name].top) + 0.01);
				expect(way, name).toEqual([...way].sort((a, b) => b - a));
			}
			for (const one of after) expect(one.Uno).toEqual(start.Uno);
		} finally {
			await page.close();
		}
	});

	it('removes several fast, each one once, and rests in the same place as if they had never been there', async () => {
		const page = await open({ list: 'Uno,Dos,Tres,Cuatro,Cinco,Seis,Siete' });
		try {
			const middle = await page.raw.evaluate(async () => {
				const click = (name: string) => document.querySelector<HTMLElement>(`[aria-label="Quitar ${name}"]`)!.click();
				const wait = (time: number) => new Promise<void>((done) => { const start = performance.now(); const look = () => (performance.now() - start >= time ? done() : requestAnimationFrame(look)); look(); });
				// fixed wait: how fast the person removes one after another, while the ones before still move
				click('Dos');
				await wait(60);
				click('Cuatro');
				await wait(130);
				click('Uno');
				click('Seis');
				// None of the ones that stay jumps: from one frame to the next it goes at most a part of its way
				const at = () => [...document.querySelectorAll<HTMLElement>('.t-chip:not([inert])')].map((one) => [one.innerText, one.getBoundingClientRect().left, one.getBoundingClientRect().top] as const);
				const steps: number[] = [];
				let last = new Map(at().map(([name, left, top]) => [name, [left, top]]));
				do {
					await new Promise((done) => requestAnimationFrame(done));
					const now = at();
					for (const [name, left, top] of now) if (last.has(name)) steps.push(Math.hypot(left - last.get(name)![0], top - last.get(name)![1]));
					last = new Map(now.map(([name, left, top]) => [name, [left, top]]));
				} while (document.querySelector('.t-chip[inert]') || document.querySelector('.t-chips')!.getAnimations({ subtree: true }).length);
				return Math.max(...steps);
			});
			await gone(page);
			expect(await labels(page)).toEqual(['Tres', 'Cinco', 'Siete']);
			expect(await page.attribute('.telar', 'data-told')).toBe('Dos,Cuatro,Uno,Seis');
			expect(middle).toBeGreaterThan(0);
			const rest = await places(page);
			const fresh = await open({ list: 'Tres,Cinco,Siete' });
			try {
				expect(rest).toEqual(await places(fresh));
			} finally {
				await fresh.close();
			}
		} finally {
			await page.close();
		}
	});

	it('tells the product only once of one that is touched twice as it leaves', async () => {
		const page = await open();
		try {
			const { left, top, width, height } = await page.rect('.t-chip-x');
			await page.raw.mouse.click(left + width / 2, top + height / 2);
			await page.raw.mouse.click(left + width / 2, top + height / 2);
			await gone(page);
			expect((await page.attribute('.telar', 'data-told'))!.split(',').filter((one) => one === 'Diseño')).toHaveLength(1);
		} finally {
			await page.close();
		}
	});

	it('changes the whole list at once, with none of the old ones among the new', async () => {
		const page = await open();
		try {
			for (const next of [['Rojo', 'Azul', 'Verde'], ['Azul', 'Negro']]) {
				await change(page, next);
				expect(await labels(page)).toEqual(next);
				expect(await page.raw.locator('.t-chip').evaluateAll((all) => all.map((one) => getComputedStyle(one).opacity))).toEqual(next.map(() => '1'));
			}
			// All of them away together: they fade, and nothing is left
			await change(page, []);
			await gone(page);
			expect(await labels(page)).toEqual([]);
			await change(page, ['Uno']);
			expect(await labels(page)).toEqual(['Uno']);
		} finally {
			await page.close();
		}
	});

	it('brings back whole one that returns before it had left', async () => {
		const page = await open();
		try {
			await x(page, 'Papelería').evaluate((one) => (one as HTMLElement).click());
			await page.raw.waitForFunction(() => document.querySelector('.t-chip[inert]'));
			await change(page, ['Diseño', 'Papelería', 'Oferta', 'Nuevos']);
			await page.settled();
			expect(await labels(page)).toEqual(['Diseño', 'Papelería', 'Oferta', 'Nuevos']);
			expect(await page.raw.locator('.t-chip').evaluateAll((all) => all.map((one) => [getComputedStyle(one).opacity, (one as HTMLElement).inert]))).toEqual(Array(4).fill(['1', false]));
			// And it leaves again as the first time
			await x(page, 'Papelería').click();
			await gone(page);
			expect(await labels(page)).toEqual(['Diseño', 'Oferta', 'Nuevos']);
		} finally {
			await page.close();
		}
	});

	it('leaves it whole when the product refuses, with the focus where it was', async () => {
		const page = await open({ mode: 'keep' });
		try {
			await x(page, 'Oferta').focus();
			await page.raw.keyboard.press('Enter');
			await page.settled();
			expect(await page.attribute('.telar', 'data-told')).toBe('Oferta');
			expect(await labels(page)).toEqual(['Diseño', 'Papelería', 'Oferta', 'Nuevos']);
			expect(await page.raw.locator('.t-chip').evaluateAll((all) => all.map((one) => [getComputedStyle(one).opacity, (one as HTMLElement).inert]))).toEqual(Array(4).fill(['1', false]));
			expect(await focused(page)).toBe('Quitar Oferta');
		} finally {
			await page.close();
		}
	});

	it('removes it at once and moves nothing with less motion', async () => {
		const page = await open({}, { reducedMotion: true });
		try {
			await x(page, 'Diseño').focus();
			const running = await page.raw.evaluate(async () => {
				document.querySelector<HTMLElement>('[aria-label="Quitar Diseño"]')!.click();
				await new Promise((done) => requestAnimationFrame(done));
				return { there: document.querySelectorAll('.t-chip').length, moving: [...document.querySelectorAll('.t-chip')].filter((one) => one.getAnimations().length).length };
			});
			expect(running).toEqual({ there: 3, moving: 0 });
			expect(await focused(page)).toBe('Quitar Papelería');
		} finally {
			await page.close();
		}
	});

	it('goes away with its screen at once, without a fade of its own', async () => {
		const page = await open();
		try {
			const left = await page.raw.evaluate(async () => {
				(window as unknown as { show: (next: boolean) => void }).show(false);
				await new Promise((done) => requestAnimationFrame(done));
				return document.querySelectorAll('.t-chips, .t-chip').length;
			});
			expect(left).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('closes the gap in its row that slides too, and keeps the one with the focus in sight', async () => {
		const page = await open({ scroll: 'yes', list: 'Diseño,Papelería,Oferta,Nuevos,Usados,De temporada' });
		try {
			await x(page, 'De temporada').focus();
			await page.raw.keyboard.press('Enter');
			await gone(page);
			expect(await focused(page)).toBe('Quitar Usados');
			for (const next of ['Nuevos', 'Oferta', 'Papelería', 'Diseño']) {
				await page.raw.keyboard.press('Enter');
				await gone(page);
				expect(await focused(page)).toBe(`Quitar ${next}`);
				const [row, now] = [await page.rect('.t-chips'), (await x(page, next).boundingBox())!];
				expect(now.x).toBeGreaterThanOrEqual(row.left);
				expect(now.x + now.width).toBeLessThanOrEqual(row.right);
			}
		} finally {
			await page.close();
		}
	});
});

describe('the focus of ChipGroup when one is removed', () => {
	it('goes to the next X, to the one before from the last, and to the group when none is left', async () => {
		const page = await open({ list: 'Diseño,Papelería,Oferta' });
		try {
			await x(page, 'Papelería').focus();
			await page.raw.keyboard.press('Enter');
			// At once: the keyboard goes on without waiting for the fade
			expect(await focused(page)).toBe('Quitar Oferta');
			await gone(page);
			expect(await focused(page)).toBe('Quitar Oferta');
			await page.raw.keyboard.press('Enter');
			expect(await focused(page)).toBe('Quitar Diseño');
			const top = await page.raw.evaluate(() => scrollY);
			await page.raw.keyboard.press('Space');
			await gone(page);
			expect(await focused(page)).toBe('Etiquetas');
			expect((await page.style('.t-chips', ['outlineStyle'])).outlineStyle).toBe('none');
			expect(await page.raw.evaluate(() => scrollY)).toBe(top);
			// The keyboard goes on from there, and the group is no stop of its own afterwards
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('after');
			expect(await page.attribute('.t-chips', 'tabindex')).toBeNull();
		} finally {
			await page.close();
		}
	});

	it('goes past the ones that are off', async () => {
		const page = await open({ off: 'Papelería' });
		try {
			await x(page, 'Diseño').focus();
			await page.raw.keyboard.press('Enter');
			expect(await focused(page)).toBe('Quitar Oferta');
		} finally {
			await page.close();
		}
	});

	it('stays where the person is when it was not in the one that is removed', async () => {
		const page = await open();
		try {
			await page.raw.locator('#before').focus();
			await change(page, ['Diseño', 'Oferta', 'Nuevos']);
			await gone(page);
			expect(await focused(page)).toBe('before');
			await x(page, 'Diseño').focus();
			await change(page, ['Diseño', 'Oferta']);
			await gone(page);
			expect(await focused(page)).toBe('Quitar Diseño');
			// It was there, and the person left it by touching the page
			await x(page, 'Oferta').focus();
			await page.raw.mouse.click(350, 700);
			await change(page, ['Diseño']);
			await gone(page);
			expect(await page.raw.evaluate(() => document.activeElement === document.body)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('goes to the next X after a dialog that asked first, and back to the same one when it is kept', async () => {
		const page = await open({ mode: 'ask' });
		try {
			await x(page, 'Papelería').focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.getByRole('button', { name: 'Conservar' }).waitFor();
			await page.settled();
			// It stays whole while the question is there
			expect(await page.raw.locator('.t-chip').nth(1).evaluate((one) => getComputedStyle(one).opacity)).toBe('1');
			await page.raw.keyboard.press('Escape');
			await page.raw.getByRole('dialog').waitFor({ state: 'detached' });
			expect(await focused(page)).toBe('Quitar Papelería');
			await page.raw.keyboard.press('Enter');
			await page.raw.getByRole('button', { name: 'Sí, quitar' }).focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.getByRole('dialog').waitFor({ state: 'detached' });
			await gone(page);
			expect(await labels(page)).toEqual(['Diseño', 'Oferta', 'Nuevos']);
			expect(await focused(page)).toBe('Quitar Oferta');
		} finally {
			await page.close();
		}
	});

	it('shows no ring after a finger', async () => {
		const page = await open({}, { touch: true, width: 390 });
		try {
			await x(page, 'Diseño').tap();
			await gone(page);
			expect(await page.raw.locator('.t-chip-x').evaluateAll((all) => all.map((one) => getComputedStyle(one).outlineStyle))).toEqual(['none', 'none', 'none']);
		} finally {
			await page.close();
		}
	});
});

describe('ChipGroup that slides, in a column that centers what it holds', () => {
	it('is as wide as the column and its margin, and never as all its chips', async () => {
		const page = await open({ kind: 'filter', scroll: 'yes', list: 'Uno,Dos,Tres,Cuatro,Cinco,Seis,Siete,Ocho,Nueve,Diez' });
		try {
			const seen = await page.raw.evaluate(() => {
				const group = document.querySelector<HTMLElement>('.t-chips')!;
				group.parentElement!.style.cssText += ';display:grid;justify-items:center;grid-template-columns:minmax(0,1fr)';
				const [box, room] = [group.getBoundingClientRect(), group.parentElement!.getBoundingClientRect()];
				return { left: box.left - room.left, right: box.right - room.right, slides: group.scrollWidth > group.clientWidth };
			});
			expect(seen).toEqual({ left: -16, right: 16, slides: true });
		} finally {
			await page.close();
		}
	});
});

describe('ChipGroup in a layer', () => {
	it.each(['dialog', 'sheet'])('filters, is removed and keeps the focus in a %s, that closes with all of it as one', async (layer) => {
		for (const [, width] of widths) {
			const page = await openFixture('ChipLayersFixture', { width, height: 844, touch: width < 720, props: { layer } });
			try {
				await page.raw.locator('#open').click();
				await page.raw.getByRole('group', { name: 'Etiquetas' }).waitFor();
				await page.settled();
				expect(await page.raw.locator('[role="dialog"]').evaluate((one) => [one, ...one.querySelectorAll('*')].filter((each) => !each.matches('.t-chips--scroll') && /auto|scroll/.test(getComputedStyle(each).overflowX) && each.scrollWidth > each.clientWidth).length)).toBe(0);
				await page.raw.getByRole('button', { name: 'Cerca' }).click();
				expect(await page.attribute('.telar', 'data-near')).toBe('true');
				await x(page, 'Oferta').focus();
				await page.raw.keyboard.press('Enter');
				await gone(page);
				expect(await focused(page)).toBe('Quitar Papelería');
				await page.raw.keyboard.press('Enter');
				await page.raw.keyboard.press('Enter');
				await gone(page);
				expect(await focused(page)).toBe('Etiquetas');
				await page.raw.keyboard.press('Escape');
				await page.raw.getByRole('dialog').waitFor({ state: 'detached' });
				expect(await focused(page)).toBe('open');
			} finally {
				await page.close();
			}
		}
	});
});

describe('ChipGroup while its product answers', () => {
	it('goes to the next X from one that was off while it was saved, and back to it when it is refused', async () => {
		const page = await open({ mode: 'busy' });
		try {
			await x(page, 'Papelería').focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.locator('.t-chip-x:disabled').waitFor();
			await page.settled();
			await call(page, 'turnOff', []);
			await expect.poll(() => focused(page)).toBe('Quitar Papelería');
			await page.raw.keyboard.press('Enter');
			await page.raw.locator('.t-chip-x:disabled').waitFor();
			await page.settled();
			await change(page, ['Diseño', 'Oferta', 'Nuevos']);
			await gone(page);
			expect(await focused(page)).toBe('Quitar Oferta');
		} finally {
			await page.close();
		}
	});

	it('waits in the group while all of them are off, and goes to the next X when it is on again', async () => {
		const page = await open({ mode: 'busy' });
		try {
			await x(page, 'Papelería').focus();
			await call(page, 'turnOff', ['Diseño', 'Papelería', 'Oferta', 'Nuevos']);
			await page.settled();
			await change(page, ['Diseño', 'Oferta', 'Nuevos']);
			await gone(page);
			expect(await focused(page)).toBe('Etiquetas');
			await call(page, 'turnOff', []);
			await expect.poll(() => focused(page)).toBe('Quitar Oferta');
		} finally {
			await page.close();
		}
	});

	it('leaves the person where they went meanwhile: to another control or to the page', async () => {
		for (const put of [(page: FixturePage) => page.raw.locator('#after').focus(), (page: FixturePage) => page.raw.mouse.click(350, 700)]) {
			const page = await open({ mode: 'busy' });
			try {
				const wait = async () => {
					await x(page, 'Papelería').focus();
					await page.raw.keyboard.press('Enter');
					await page.raw.locator('.t-chip-x:disabled').waitFor();
					await page.settled();
					await put(page);
					return focused(page);
				};
				const there = await wait();
				await call(page, 'turnOff', []);
				await page.settled();
				expect(await focused(page)).toBe(there);
				expect(await wait()).toBe(there);
				// Also if they left it later, to the page, from that control
				await page.raw.mouse.click(350, 700);
				await change(page, ['Diseño', 'Oferta', 'Nuevos']);
				await gone(page);
				expect(await page.raw.evaluate(() => document.activeElement === document.body)).toBe(true);
			} finally {
				await page.close();
			}
		}
	});

	it('shows no ring when it goes back after a finger', async () => {
		const page = await open({ mode: 'busy' }, { touch: true, width: 390 });
		try {
			await x(page, 'Diseño').tap();
			await page.raw.locator('.t-chip-x:disabled').waitFor();
			await page.settled();
			await call(page, 'turnOff', []);
			await page.settled();
			expect(await page.raw.locator('.t-chip-x').evaluateAll((all) => all.map((one) => getComputedStyle(one).outlineStyle))).toEqual(Array(4).fill('none'));
		} finally {
			await page.close();
		}
	});

	it.each([['still fading', false], ['already gone', true]])('goes to the next X when the dialog that asked closes after the chip left: %s', async (_, wait) => {
		const page = await open({ mode: 'late' });
		try {
			await x(page, 'Papelería').focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.getByRole('button', { name: 'Sí, quitar' }).focus();
			await page.settled();
			if (wait) {
				await page.raw.keyboard.press('Enter');
				await gone(page);
				// The dialog keeps it while it is open
				expect(await page.raw.evaluate(() => document.activeElement!.textContent)).toBe('Sí, quitar');
				// Another one leaves by itself meanwhile, and it was the next
				await change(page, ['Diseño', 'Nuevos']);
				await gone(page);
				await call(page, 'shut');
			} else
				await page.raw.evaluate(async () => {
					(document.activeElement as HTMLElement).click();
					await Promise.resolve();
					setTimeout(() => (window as unknown as { shut: () => void }).shut());
				});
			await page.raw.getByRole('dialog').waitFor({ state: 'detached' });
			await gone(page);
			expect(await focused(page)).toBe(wait ? 'Quitar Nuevos' : 'Quitar Oferta');
		} finally {
			await page.close();
		}
	});

	it.each([['no-preference', false], ['reduce', true]])('keeps the one with the focus in sight in its row that slides: %s', async (_, reducedMotion) => {
		for (const way of ['remove', 'replace']) {
			const list = 'Uno,Dos,Tres,X,Papelería y regalos,Zeta,Omega,Beta';
			const page = await open({ scroll: 'yes', wide: '260', list }, { reducedMotion, width: 390 });
			try {
				await page.raw.locator('.t-chips').evaluate((one) => (one.scrollLeft = 0));
				await page.raw.locator('.t-chips').evaluate((one) => (one.scrollLeft = one.children[3].getBoundingClientRect().right - one.getBoundingClientRect().right + 16));
				await x(page, 'X').evaluate((one) => one.focus({ preventScroll: true }));
				if (way === 'remove') await page.raw.keyboard.press('Enter');
				else await change(page, ['Uno', 'Dos', 'Tres', 'Papelería y regalos', 'Zeta', 'Omega', 'Nueva']);
				await gone(page);
				expect(await focused(page)).toBe('Quitar Papelería y regalos');
				const [row, now] = [await page.rect('.t-chips'), (await x(page, 'Papelería y regalos').boundingBox())!];
				expect(now.x, way).toBeGreaterThanOrEqual(row.left);
				expect(now.x + now.width, way).toBeLessThanOrEqual(row.right);
			} finally {
				await page.close();
			}
		}
	});
});

describe('ChipGroup that changes as a whole', () => {
	it.each([['another chip', false], ['the same one', true]])('goes from tags to filters and back with only one set in the page: %s', async (_, prop) => {
		const page = await open();
		try {
			const counts = async (next: boolean) => {
				const seen = await during<number>(page, `() => window.edit(${next}, ${prop})`, `() => document.querySelectorAll('.t-chip').length`);
				return [...new Set(seen.slice(1))];
			};
			await call(page, 'edit', true, prop);
			await gone(page);
			expect(await counts(false)).toEqual([4]);
			expect(await page.raw.locator('.t-chip[aria-pressed]').count()).toBe(4);
			expect(await counts(true)).toEqual([4]);
		} finally {
			await page.close();
		}
	});

	it('forgets that one came though the page draws nothing, as in a tab that is not in sight', async () => {
		const page = await open();
		try {
			const fades = await page.raw.evaluate(async () => {
				const { change } = window as unknown as { change: (next: string[]) => void };
				const draw = window.requestAnimationFrame;
				window.requestAnimationFrame = () => 0;
				change(['Diseño', 'Papelería', 'Oferta', 'Nuevos', 'Usados']);
				await new Promise((done) => setTimeout(done));
				await new Promise((done) => setTimeout(done));
				window.requestAnimationFrame = draw;
				change(['Diseño', 'Papelería', 'Oferta', 'Nuevos']);
				await new Promise((done) => setTimeout(done));
				return document.querySelectorAll('.t-chip[inert]').length;
			});
			expect(fades).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('hands one over to another group: it comes whole there, and the focus goes on here', async () => {
		const page = await open();
		try {
			await x(page, 'Papelería').focus();
			await call(page, 'move', 'Papelería');
			await gone(page);
			const held = await page.raw.locator('.t-chips').evaluateAll((all) => all.map((one) => [...one.querySelectorAll('.t-chip-label')].map((label) => label.textContent)));
			expect(held).toEqual([['Diseño', 'Oferta', 'Nuevos'], ['Papelería']]);
			expect(await focused(page)).toBe('Quitar Oferta');
			await x(page, 'Papelería').focus();
			await page.raw.keyboard.press('Enter');
			expect(await page.raw.locator('.t-chip').last().evaluate((one) => getComputedStyle(one).opacity)).toBe('1');
		} finally {
			await page.close();
		}
	});
});

describe('ChipGroup in a page drawn larger or smaller, or with each chip in something else', () => {
	it.each(['', 'zoom:2', 'transform:scale(.5);transform-origin:0 0'])('starts the slide from where each one was: "%s"', async (held) => {
		for (const wrap of ['', 'span', 'tooltip']) {
			const page = await open({ held, wrap, list: 'Uno,Dos,Tres' }, { width: 1280 });
			try {
				const seen = await page.raw.evaluate(async () => {
					const at = () => document.querySelectorAll('.t-chip')[document.querySelectorAll('.t-chip').length - 1].getBoundingClientRect().left;
					const all = [at()];
					// The slide is held as it starts, and the test moves its clock: a slow machine draws too few frames of it
					const slide = new Promise<Animation>((held) => {
						const animate = Element.prototype.animate;
						Element.prototype.animate = function (...given) {
							const one = animate.apply(this, given);
							if (Array.isArray(given[0]) && given[0].some((frame) => 'translate' in frame)) {
								one.pause();
								held(one);
							}
							return one;
						};
					});
					(window as unknown as { change: (next: string[]) => void }).change(['Uno', 'Tres']);
					const one = await slide;
					const whole = Number(one.effect!.getComputedTiming().duration);
					for (const part of [0, 0.1, 0.3, 0.6]) {
						one.currentTime = whole * part;
						all.push(at());
					}
					one.finish();
					all.push(at());
					return all;
				});
				expect(seen[1], wrap).toBeCloseTo(seen[0], 0);
				expect(seen.at(-1)!, wrap).toBeLessThan(seen[0] - 10);
				// It goes through the middle, not at once
				expect(new Set(seen.map(Math.round)).size, wrap).toBeGreaterThan(3);
				expect(seen, wrap).toEqual([...seen].sort((a, b) => b - a));
			} finally {
				await page.close();
			}
		}
	});

	it.each(['span', 'tooltip'])('cuts a long one, and keeps the room between lines of small ones, in a %s', async (wrap) => {
		for (const kind of ['remove', 'filter'])
			for (const [size, line] of [['default', 48], ['small', 44]] as const) {
				const page = await open({ wrap, kind, size, wide: '200', list: 'Una etiqueta muy larga que no cabe en la línea,Dos,Tres,Cuatro' });
				try {
					const seen = await page.raw.evaluate(() => {
						const group = document.querySelector('.t-chips')!.getBoundingClientRect();
						return [...document.querySelectorAll('.t-chip')].map((one) => one.getBoundingClientRect()).map((one) => ({ width: one.width, top: one.top - group.top, height: one.height, right: one.right - group.left }));
					});
					expect(seen[0]).toMatchObject({ width: 200, top: 0 });
					expect(seen[1]).toMatchObject({ top: line, height: size === 'small' ? 32 : 40 });
					expect(new Set(seen.map(({ top }) => top % line))).toEqual(new Set([0]));
					expect(Math.max(...seen.map(({ right }) => right))).toBeLessThanOrEqual(200);
				} finally {
					await page.close();
				}
			}
	});
});
