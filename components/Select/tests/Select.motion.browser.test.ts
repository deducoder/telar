import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const options = [{ value: 'day', label: 'Hoy' }, { value: 'month', label: 'Últimos treinta días' }, { value: 'week', label: 'Semana' }];
async function open(given: object, act: (page: FixturePage) => Promise<void>, more: OpenOptions = {}) {
	const page = await openFixture('SelectFixture', { ...more, props: { given: JSON.stringify({ options, value: 'day', compact: true, ...given }) } });
	try {
		await act(page);
	} finally {
		await page.close();
	}
}
/** The product puts another value, and what moves for it is held where it starts: the width of the piece, the texts drawn and where each one goes. */
const change = (page: FixturePage, value: string) =>
	page.raw.evaluate(async (value) => {
		const box = document.querySelector<HTMLElement>('.t-select')!;
		const before = box.getBoundingClientRect().width;
		(window as unknown as { change: (next: object) => void }).change({ value });
		await Promise.resolve();
		const all = box.getAnimations({ subtree: true });
		for (const one of all) one.pause();
		const read = () => ({
			width: box.getBoundingClientRect().width,
			seen: [...box.querySelectorAll<HTMLElement>('.t-select-says')].map((one) => [one.textContent, Number(getComputedStyle(one).opacity)]),
			own: getComputedStyle(box.querySelector('select')!).color
		});
		const start = read();
		const last = Math.max(0, ...all.map((one) => Number(one.effect!.getComputedTiming().endTime)));
		for (const one of all) one.currentTime = last - 0.01;
		const end = read();
		for (const one of all) one.finish();
		await new Promise(requestAnimationFrame);
		await new Promise(requestAnimationFrame);
		return { before, start, end, last, after: read(), moving: box.getAnimations({ subtree: true }).length };
	}, value);
const CLEAR = 'rgba(0, 0, 0, 0)';

describe('what Select does when its value changes', () => {
	it.each([['a longer', 'day', 'month', 'Hoy', 'Últimos treinta días'], ['a shorter', 'month', 'day', 'Últimos treinta días', 'Hoy']])('goes to %s value from where it was, without a jump', async (_, from, to, old, next) => {
		await open({ value: from }, async (page) => {
			const { before, start, end, after, moving, last } = await change(page, to);
			expect(start.width).toBeCloseTo(before, 0);
			expect(start.seen).toEqual([[old, 1], [next, 0]]);
			expect(start.own).toBe(CLEAR);
			expect(end.width).toBeCloseTo(after.width, 0);
			expect(end.seen.map(([text, seen]) => [text, Math.round(seen as number)])).toEqual([[old, 0], [next, 1]]);
			expect(Math.abs(after.width - before)).toBeGreaterThan(20);
			expect([after.seen, moving, after.own === CLEAR]).toEqual([[], 0, false]);
			expect(last).toBeLessThanOrEqual(400);
		});
	});

	it('changes in a field without changing its width', async () => {
		await open({ compact: false }, async (page) => {
			const { before, start, end, after } = await change(page, 'month');
			expect([start.width, end.width, after.width]).toEqual([before, before, before]);
			expect(start.seen).toEqual([['Hoy', 1], ['Últimos treinta días', 0]]);
		});
	});

	it('goes on from where it is when it changes again on the way, and leaves nothing behind', async () => {
		await open({}, async (page) => {
			await page.raw.evaluate(async () => {
				const { change } = window as unknown as { change: (next: object) => void };
				for (const value of ['month', 'week', 'day', 'month']) {
					change({ value });
					await new Promise(requestAnimationFrame);
					await new Promise(requestAnimationFrame);
				}
			});
			await expect.poll(() => page.raw.locator('.t-select-says').count()).toBe(0);
			expect(await page.raw.evaluate(() => [document.querySelector('.t-select')!.getAnimations({ subtree: true }).length, document.querySelector<HTMLSelectElement>('#pick')!.value])).toEqual([0, 'month']);
		});
	});

	it('takes out the icon it had and brings the new one with the value', async () => {
		const [one, other] = ['M200-440v-80h560v80H200Z', 'M440-200v-560h80v560h-80Z'];
		await open({ options: [{ value: 'day', label: 'Hoy', icon: one }, { value: 'week', label: 'Semana', icon: other }] }, async (page) => {
			const start = await page.raw.evaluate(async () => {
				(window as unknown as { change: (next: object) => void }).change({ value: 'week' });
				await Promise.resolve();
				const box = document.querySelector('.t-select')!;
				for (const one of box.getAnimations({ subtree: true })) one.pause();
				return [...box.querySelectorAll('.t-select-sign')].map((one) => [one.querySelector('path')!.getAttribute('d'), Number(getComputedStyle(one).opacity)]);
			});
			expect(new Map(start as [string, number][])).toEqual(new Map([[one, 1], [other, 0]]));
		});
	});

	it.each([
		['a longer value, loose', true, 'day', 'month', 'Hoy', 'Últimos treinta días'],
		['a shorter value, loose', true, 'month', 'day', 'Últimos treinta días', 'Hoy'],
		['another value, in a field', false, 'day', 'month', 'Hoy', 'Últimos treinta días'],
		['a longer value, loose, in the list of the browser', true, 'day', 'month', 'Hoy', 'Últimos treinta días', { width: 390, height: 760, touch: true }],
		['a shorter value, loose, in the list of the browser', true, 'month', 'day', 'Últimos treinta días', 'Hoy', { width: 390, height: 760, touch: true }]
	] as [string, boolean, string, string, string, string, OpenOptions?][])('goes without a jump to what a person chooses in the list: %s', async (_, compact, from, to, old, next, phone) => {
		await open({ compact, value: from }, async (page) => {
			const before = (await page.rect('.t-select')).width;
			// The list of the browser cannot be opened in a test: it is chosen without drawing it
			if (phone) await page.raw.focus('#pick');
			else {
				await page.raw.click('#pick');
				await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#pick')!, '::picker(select)').opacity === '1');
			}
			// Every frame from before the choice: the width, and how much of each text is seen. What moves goes 16 ms of its own time at each
			// one, so a slow machine sees the whole way, and not only the few frames it could draw
			await page.raw.evaluate(() => {
				const frames: { width: number; seen: Record<string, number> }[] = [];
				Object.assign(window, { frames });
				const box = document.querySelector('.t-select')!;
				const at = new Map<Animation, number>();
				const read = () => {
					for (const one of box.getAnimations({ subtree: true })) {
						one.pause();
						at.set(one, (at.get(one) ?? 0) + 16);
						if (at.get(one)! < Number(one.effect!.getComputedTiming().endTime)) one.currentTime = at.get(one)!;
						else one.finish();
					}
					frames.push({ width: box.getBoundingClientRect().width, seen: Object.fromEntries([...box.querySelectorAll('.t-select-says')].map((one) => [one.textContent, Number(getComputedStyle(one).opacity)])) });
					requestAnimationFrame(read);
				};
				// What starts waits for the next frame, which on a slow machine may come with it over
				new MutationObserver(() => box.getAnimations({ subtree: true }).forEach((one) => one.pause())).observe(box, { subtree: true, childList: true, attributes: true });
				requestAnimationFrame(read);
			});
			if (phone) await page.raw.selectOption('#pick', to);
			else await page.raw.locator('#pick option', { hasText: next }).click();
			await expect.poll(() => page.raw.textContent('#value')).not.toBe(`"${from}"`);
			await expect.poll(() => page.raw.locator('.t-select-says').count()).toBe(0);
			const after = (await page.rect('.t-select')).width;
			const frames = await page.raw.evaluate(() => (window as unknown as { frames: { width: number; seen: Record<string, number> }[] }).frames);
			const moving = frames.filter(({ seen }) => next in seen);
			// The first frame of the change is still near what it was, since part of a frame has already gone by, and from there the width only goes towards the new one
			expect(Math.abs(moving[0].width - before)).toBeLessThanOrEqual(Math.abs(after - before) * 0.3);
			expect([moving[0].seen[old] > 0.5, moving[0].seen[next] < 0.5]).toEqual([true, true]);
			const way = Math.sign(Math.round(after - before));
			frames.reduce((last, { width }) => {
				expect((width - last) * (way || 1)).toBeGreaterThan(-0.5);
				return width;
			}, before);
			if (!compact) expect(new Set(frames.map(({ width }) => Math.round(width)))).toEqual(new Set([Math.round(before)]));
			else expect(frames.some(({ width }) => Math.min(before, after) + 2 < width && width < Math.max(before, after) - 2)).toBe(true);
		}, phone);
	});

	it('changes at once when the person asked for less motion', async () => {
		await open({}, async (page) => {
			const { start, after, last } = await change(page, 'month');
			expect([start.width, start.seen, last]).toEqual([after.width, [], 0]);
		}, { reducedMotion: true } as OpenOptions);
	});
});
