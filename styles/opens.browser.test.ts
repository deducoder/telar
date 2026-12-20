import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const sent = `[...new FormData(document.getElementById('form')).keys()]`;
const inside = (outer: DOMRect, inner: DOMRect) => inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5 && inner.top >= outer.top - 0.5 && inner.bottom <= outer.bottom + 0.5;
/**
 * Chooses `option` and reads the height of `card`, the box of its fieldset and the opacity of what is inside it through the
 * transitions it starts, at fixed moments of their time and not of the clock: every transition is paused and taken 16 ms at a time
 * to its end, then finished, so a machine that paints few frames reads the same.
 * `busy` keeps the page busy that long at each moment, as a loaded machine does.
 */
const frames = (option: string, card: string, busy = 0) => `(async () => {
	const fields = document.querySelector('${card} .t-opens-fields > fieldset');
	const box = document.querySelector('${card}');
	const read = () => {
		const until = performance.now() + ${busy};
		while (performance.now() < until);
		const outer = box.getBoundingClientRect();
		const inner = fields.getBoundingClientRect();
		return { height: outer.height, fieldsTop: inner.top, fieldsBottom: inner.bottom, top: outer.top, bottom: outer.bottom, opacity: getComputedStyle(fields).visibility === 'hidden' ? 0 : Number(getComputedStyle(fields.firstElementChild).opacity) * Number(getComputedStyle(fields).opacity) * Number(getComputedStyle(fields.parentElement).opacity) };
	};
	document.querySelector('${option}').click();
	await new Promise((resolve) => requestAnimationFrame(resolve));
	const moving = document.querySelector('.telar').getAnimations({ subtree: true });
	moving.forEach((one) => one.pause());
	const end = Math.max(0, ...moving.map((one) => one.effect.getComputedTiming().endTime));
	const seen = [];
	for (let at = 0; at < end; at += 16) {
		moving.forEach((one) => (one.currentTime = at));
		seen.push(read());
	}
	moving.forEach((one) => one.finish());
	await new Promise((resolve) => requestAnimationFrame(resolve));
	seen.push(read());
	return seen;
})()`;
type Frame = { height: number; fieldsTop: number; fieldsBottom: number; top: number; bottom: number; opacity: number };
const hidden = (card: string) => `(() => { const f = document.querySelector('${card} .t-opens-fields'); const s = getComputedStyle(f); return s.visibility === 'hidden' && f.getBoundingClientRect().height === 0; })()`;
// Reads a value of the page as the browser computes it, on a probe inside .telar
const computed = (property: string, value: string) =>
	`(() => { const e = document.createElement('i'); e.style.${property} = '${value}'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${property}; e.remove(); return c; })()`;
const accent = computed('color', 'var(--accent)');
// Waits until nothing of the page is moving
const settled = (page: Awaited<ReturnType<typeof openFixture>>) => page.raw.waitForFunction(() => document.querySelector('.telar')!.getAnimations({ subtree: true }).length === 0);

describe('the fields a chosen option opens', () => {
	it('stay closed and unsent until the option is chosen, then show inside its card, which grows with one accent border', async () => {
		const page = await openFixture('OpensFixture');
		try {
			const closed = await page.rect('#card');
			expect(await page.evaluate<boolean>(hidden('#card'))).toBe(true);
			expect(await page.evaluate<string[]>(sent)).not.toContain('number');
			await page.raw.click('#card .t-choice');
			await settled(page);
			const card = await page.rect('#card');
			expect(card.height).toBeGreaterThan(closed.height + 40);
			expect(inside(card, await page.rect('#number'))).toBe(true);
			const color = await page.evaluate<string>(accent);
			expect((await page.style('#card', ['boxShadow'])).boxShadow).toContain(color);
			expect((await page.style('#card > .t-choice', ['boxShadow'])).boxShadow).toBe('none');
			expect(await page.evaluate<string[]>(sent)).toEqual(expect.arrayContaining(['pay', 'number']));
		} finally {
			await page.close();
		}
	});

	it('go away and are not sent when another option is chosen, and the new one shows its own', async () => {
		const page = await openFixture('OpensFixture');
		try {
			await page.raw.click('#card .t-choice');
			await page.raw.click('#transfer .t-choice');
			await settled(page);
			expect(await page.evaluate<boolean>(hidden('#card'))).toBe(true);
			expect(inside(await page.rect('#transfer'), await page.rect('#clabe'))).toBe(true);
			const keys = await page.evaluate<string[]>(sent);
			expect(keys).toContain('clabe');
			expect(keys).not.toContain('number');
			await page.raw.click('#cash');
			expect(await page.evaluate<string[]>(sent)).not.toEqual(expect.arrayContaining(['clabe']));
		} finally {
			await page.close();
		}
	});
});

describe('the fields a switch opens', () => {
	it('show inside its own card under its line when it is turned on, and are not sent while it is off', async () => {
		const page = await openFixture('OpensFixture');
		try {
			expect(await page.evaluate<string[]>(sent)).not.toContain('rfc');
			await page.raw.click('#invoice .t-switch');
			await settled(page);
			const line = await page.rect('#invoice > .t-line');
			const field = await page.rect('#rfc');
			expect(inside(await page.rect('#invoice'), field)).toBe(true);
			expect(field.top).toBeGreaterThan(line.bottom);
			expect(await page.evaluate<string[]>(sent)).toContain('rfc');
			await page.raw.click('#invoice .t-switch');
			expect(await page.evaluate<string[]>(sent)).not.toContain('rfc');
		} finally {
			await page.close();
		}
	});
});

describe('cards that open fields', () => {
	it('grow their room in its card and come in whole once it is open, never outside the card', async () => {
		const page = await openFixture('OpensFixture');
		try {
			const closed = (await page.rect('#card')).height;
			const seen = (await page.raw.evaluate(frames('#card .t-choice', '#card'))) as Frame[];
			const open = seen.at(-1)!.height;
			expect(open).toBeGreaterThan(closed + 40);
			// The card grows through the frames between both heights, without jumping to its size
			expect(seen.some((one) => one.height > closed + 4 && one.height < open - 4)).toBe(true);
			// The fields come in after their room starts growing: faint while it grows, whole at the end
			expect(seen[0].opacity).toBeLessThan(1);
			expect(seen.at(-1)!.opacity).toBe(1);
			for (const one of seen) {
				expect(one.fieldsTop).toBeGreaterThanOrEqual(one.top - 0.5);
				expect(one.fieldsBottom).toBeLessThanOrEqual(one.bottom + 0.5);
			}
		} finally {
			await page.close();
		}
	});

	it('reads the same motion when the page is too busy to paint every frame', async () => {
		const page = await openFixture('OpensFixture');
		try {
			const closed = (await page.rect('#card')).height;
			// Each frame the page is busy for 100 ms, as a loaded machine leaves it: the card still goes through its heights
			const seen = (await page.raw.evaluate(frames('#card .t-choice', '#card', 100))) as Frame[];
			const open = seen.at(-1)!.height;
			expect(open).toBeGreaterThan(closed + 40);
			expect(seen.some((one) => one.height > closed + 4 && one.height < open - 4)).toBe(true);
			for (let at = 1; at < seen.length; at++) expect(seen[at].height - seen[at - 1].height).toBeLessThan((open - closed) / 2);
		} finally {
			await page.close();
		}
	});

	it('fade first when another option is chosen, and then their room closes without a jump, never outside the card', async () => {
		const page = await openFixture('OpensFixture');
		try {
			await page.raw.click('#transfer .t-choice');
			await settled(page);
			const open = (await page.rect('#transfer')).height;
			const seen = (await page.raw.evaluate(frames('#card .t-choice', '#transfer'))) as Frame[];
			const closed = seen.at(-1)!.height;
			expect(open).toBeGreaterThan(closed + 40);
			// The fields are still seen, fading, while the card keeps its height
			const fading = seen.findIndex((one) => one.opacity > 0 && one.opacity < 1);
			expect(fading).toBeGreaterThanOrEqual(0);
			expect(seen[fading].height).toBeCloseTo(open, 0);
			// Then the room closes through the frames, no step bigger than half of it
			expect(seen.some((one) => one.height < open - 4 && one.height > closed + 4)).toBe(true);
			for (let at = 1; at < seen.length; at++) expect(seen[at - 1].height - seen[at].height).toBeLessThan((open - closed) / 2);
			for (const one of seen) {
				expect(one.fieldsTop).toBeGreaterThanOrEqual(one.top - 0.5);
				expect(one.fieldsBottom).toBeLessThanOrEqual(one.bottom + 0.5);
			}
			expect(seen.at(-1)!.opacity).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('take every time they move in, the delays too, from the motion tokens', async () => {
		const page = await openFixture('OpensFixture');
		try {
			await page.raw.click('#card .t-choice');
			const read = await page.evaluate<{ tokens: number[]; times: number[] }>(`(() => {
				const seconds = (value) => value.split(', ').map((one) => parseFloat(one) * (one.endsWith('ms') ? 1 : 1000));
				const probe = document.createElement('i');
				document.querySelector('.telar').append(probe);
				const tokens = ['fast', 'base', 'slide', 'exit', 'stagger'].map((name) => { probe.style.transitionDuration = 'var(--motion-' + name + ')'; return seconds(getComputedStyle(probe).transitionDuration)[0]; });
				probe.remove();
				const times = ['#card', '#transfer'].flatMap((card) => [card + ' .t-opens-fields', card + ' .t-opens-fields > fieldset']).flatMap((selector) => {
					const style = getComputedStyle(document.querySelector(selector));
					return [...seconds(style.transitionDuration), ...seconds(style.transitionDelay)];
				});
				return { tokens, times };
			})()`);
			// A time is a token, or a token after another one
			const allowed = new Set([0, ...read.tokens, ...read.tokens.flatMap((one) => read.tokens.map((other) => one + other))]);
			for (const time of read.times) expect(allowed).toContain(time);
		} finally {
			await page.close();
		}
	});

	it('leave room for the focus ring of every field inside what they clip, once open', async () => {
		const page = await openFixture('OpensFixture');
		try {
			await page.raw.click('#card .t-choice');
			await settled(page);
			const gaps = await page.evaluate<number[]>(`(() => {
				const fields = document.querySelector('#card .t-opens-fields > fieldset');
				const outer = fields.getBoundingClientRect();
				return [...fields.children].flatMap((child) => { const inner = child.getBoundingClientRect(); return [inner.top - outer.top, outer.right - inner.right, outer.bottom - inner.bottom, inner.left - outer.left]; });
			})()`);
			// A ring is drawn 2 out of its control and is 1.5 thick
			for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(4);
		} finally {
			await page.close();
		}
	});

	it('go 8 apart from the next card of options or switches', async () => {
		const page = await openFixture('OpensFixture');
		try {
			const gap = async (a: string, b: string) => Math.round((await page.rect(b)).top - (await page.rect(a)).bottom);
			expect(await gap('#card', '#transfer')).toBe(8);
			expect(await gap('#transfer', '#cash')).toBe(8);
			expect(await gap('#invoice', '#note')).toBe(8);
			expect((await page.style('#invoice', ['backgroundColor'])).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});

	it('with less motion only fade in and out in 120 ms, without moving, and their room changes at once', async () => {
		const page = await openFixture('OpensFixture', { reducedMotion: true });
		try {
			const read = (card: string) =>
				page.evaluate<{ translate: string; property: string; duration: string; room: string }>(`(() => {
					const room = getComputedStyle(document.querySelector('${card} .t-opens-fields'));
					const fields = getComputedStyle(document.querySelector('${card} .t-opens-fields > fieldset'));
					return { translate: fields.translate, property: fields.transitionProperty, duration: fields.transitionDuration, room: room.transitionDuration };
				})()`);
			await page.raw.click('#card .t-choice');
			for (const one of [await read('#card'), await read('#transfer')]) {
				expect(one.translate).toBe('none');
				expect(one.property).toBe('opacity');
				expect(one.duration).toBe('0.12s');
				expect(one.room.split(', ').every((part) => part === '0s')).toBe(true);
			}
		} finally {
			await page.close();
		}
	});

	it('open with the motion of Telar, and without it when motion is reduced', async () => {
		const moving = await openFixture('OpensFixture');
		const still = await openFixture('OpensFixture', { reducedMotion: true });
		try {
			// Read with the option chosen: the fields of a closed card carry the motion they close with
			for (const page of [moving, still]) await page.raw.click('#card .t-choice');
			const duration = (page: typeof moving) => page.evaluate<string>(`getComputedStyle(document.querySelector('#card .t-opens-fields')).transitionDuration`);
			const base = await moving.evaluate<string>(computed('transitionDuration', 'var(--motion-base)'));
			expect((await duration(moving)).split(', ')).toContain(base);
			expect((await duration(still)).split(', ').every((one) => one === '0s')).toBe(true);
		} finally {
			await moving.close();
			await still.close();
		}
	});
});
