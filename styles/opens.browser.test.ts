import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const sent = `[...new FormData(document.getElementById('form')).keys()]`;
const inside = (outer: DOMRect, inner: DOMRect) => inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5 && inner.top >= outer.top - 0.5 && inner.bottom <= outer.bottom + 0.5;
const accent = `(() => { const e = document.createElement('i'); e.style.color = 'var(--accent)'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).color; e.remove(); return c; })()`;

describe('the fields a chosen option opens', () => {
	it('stay closed and unsent until the option is chosen, then show inside its card, which grows with one accent border', async () => {
		const page = await openFixture('OpensFixture');
		try {
			const closed = await page.rect('#card');
			expect(await page.evaluate<boolean>(`getComputedStyle(document.querySelector('#card .t-opens-fields')).display === 'none'`)).toBe(true);
			expect(await page.evaluate<string[]>(sent)).not.toContain('number');
			await page.raw.click('#card .t-choice');
			await page.raw.waitForTimeout(600);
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
			await page.raw.waitForTimeout(600);
			expect(await page.evaluate<boolean>(`getComputedStyle(document.querySelector('#card .t-opens-fields')).display === 'none'`)).toBe(true);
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
			await page.raw.waitForTimeout(600);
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

	it('open with the motion of Telar, and without it when motion is reduced', async () => {
		const moving = await openFixture('OpensFixture');
		const still = await openFixture('OpensFixture', { reducedMotion: true });
		try {
			const duration = (page: typeof moving) => page.evaluate<string>(`getComputedStyle(document.querySelector('#card .t-opens-fields')).transitionDuration`);
			const base = await moving.evaluate<string>(`(() => { const e = document.createElement('i'); e.style.transitionDuration = 'var(--motion-base)'; document.querySelector('.telar').append(e); const d = getComputedStyle(e).transitionDuration; e.remove(); return d; })()`);
			expect((await duration(moving)).split(', ')).toContain(base);
			expect((await duration(still)).split(', ').every((one) => one === '0s')).toBe(true);
		} finally {
			await moving.close();
			await still.close();
		}
	});
});
