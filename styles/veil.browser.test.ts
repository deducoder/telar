import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, openManual, openPiece } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// What goes over a surface is a veil of the text: the same on the page and inside any box, a step above whatever is behind it.
// The surfaces themselves stay solid.

/** Reads, in the page, each control of each box: its background as computed and as composed over the box behind it. */
const read = (attribute: string) => `(() => {
	const rgba = (c) => {
		const n = c.match(/[\\d.]+/g).map(Number);
		if (c.startsWith('color(')) return { r: n[0] * 255, g: n[1] * 255, b: n[2] * 255, a: n.length > 3 ? n[3] : 1 };
		return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 };
	};
	const behind = (el) => { for (let n = el.parentElement; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c.a === 1) return c; } };
	const out = {};
	for (const box of document.querySelectorAll('[data-box]')) {
		const row = (out[box.dataset.box] = {});
		for (const el of box.querySelectorAll('[${attribute}]')) {
			const own = getComputedStyle(el).backgroundColor;
			const c = rgba(own), b = behind(el);
			const mix = (k) => Math.round(c[k] * c.a + b[k] * (1 - c.a));
			row[el.getAttribute('${attribute}')] = { own, alpha: c.a, composed: [mix('r'), mix('g'), mix('b')].join(','), behind: [b.r, b.g, b.b].map(Math.round).join(',') };
		}
	}
	return out;
})()`;

const resolved = (variable: string) =>
	`(() => { const e = document.createElement('i'); e.style.backgroundColor = 'var(${variable})'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })()`;

type Read = Record<string, Record<string, { own: string; alpha: number; composed: string; behind: string }>>;

for (const theme of ['light', 'dark'] as const) {
	describe(`a control over a surface (${theme})`, () => {
		it('is the same veil on the page and inside every box, a step above what is behind it', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				const drawn = await page.evaluate<Read>(read('data-c'));
				const onPage = drawn.page;
				expect(Object.keys(onPage).length).toBe(14);
				for (const [control, { own, alpha, composed, behind }] of Object.entries(onPage)) {
					expect(alpha, `${control} is a veil`).toBeLessThan(1);
					expect(alpha, `${control} is a veil`).toBeGreaterThan(0);
					expect(composed, `${control} stands a step above the page`).not.toBe(behind);
					for (const [box, controls] of Object.entries(drawn).filter(([name]) => name.startsWith('t-'))) {
						expect(controls[control].own, `${control} inside ${box}`).toBe(own);
						expect(controls[control].composed, `${control} stands a step above ${box}`).not.toBe(controls[control].behind);
					}
				}
			} finally {
				await page.close();
			}
		});

		it('takes the tone of a colored card', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				const drawn = await page.evaluate<Read>(read('data-c'));
				for (const tint of ['t-card t-card--anil', 't-card t-card--teja', 't-card t-card--encino'])
					for (const [control, { composed }] of Object.entries(drawn[tint])) expect(composed, `${control} in ${tint}`).not.toBe(drawn['t-card'][control].composed);
			} finally {
				await page.close();
			}
		});

		it('leaves the event of a day of the week as a veil over the day', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				const event = await page.style('[data-c="event"]', ['backgroundColor']);
				expect(event.backgroundColor).toBe((await page.style('[data-box="page"] [data-c="input"]', ['backgroundColor'])).backgroundColor);
			} finally {
				await page.close();
			}
		});

		it('leaves a neutral badge over a photo solid, on the surface, so the photo does not show through', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				expect((await page.style('[data-photo="badge"]', ['backgroundColor'])).backgroundColor).toBe(await page.evaluate<string>(resolved('--surface')));
			} finally {
				await page.close();
			}
		});

		it('keeps the card, the group, the row, the sheet and the header in their solid color', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				const alt = await page.evaluate<string>(resolved('--surface-alt'));
				const surface = await page.evaluate<string>(resolved('--surface'));
				for (const [one, color] of [['card', alt], ['group', alt], ['row', alt], ['header', alt], ['sheet', surface]])
					expect((await page.style(`[data-surface="${one}"]`, ['backgroundColor'])).backgroundColor, one).toBe(color);
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of ['light', 'dark'] as const) {
	describe(`a control over a surface under the pointer and pressed (${theme})`, () => {
		it('raises its veil one step, from 5 to 11 and to 17, the same on the page and inside every box', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				const drawn = await page.evaluate<Read>(read('data-s'));
				const onPage = drawn.page;
				expect(Object.keys(onPage).length).toBe(8);
				for (const [state, { own, alpha }] of Object.entries(onPage)) {
					expect(alpha, state).toBeCloseTo(state.endsWith('is-hover') ? 0.11 : 0.17, 2);
					for (const [box, states] of Object.entries(drawn).filter(([name]) => name.startsWith('t-'))) expect(states[state].own, `${state} inside ${box}`).toBe(own);
				}
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of ['light', 'dark'] as const) {
	describe(`a chosen control (${theme})`, () => {
		it('is the accent at 12% over what is behind it, the same on the page and inside every box', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				const drawn = await page.evaluate<Read>(read('data-chosen'));
				const onPage = drawn.page;
				expect(Object.keys(onPage).length).toBe(5);
				for (const [chosen, { own, alpha }] of Object.entries(onPage)) {
					expect(alpha, chosen).toBeCloseTo(0.12, 2);
					for (const [box, all] of Object.entries(drawn).filter(([name]) => name.startsWith('t-'))) expect(all[chosen].own, `${chosen} inside ${box}`).toBe(own);
				}
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of ['light', 'dark'] as const) {
	describe(`the track of a meter (${theme})`, () => {
		it('is the same veil on the page and inside a group, a step above what is behind it', async () => {
			const page = await openFixture('ControlsInBoxFixture', { theme, width: 400 });
			try {
				const drawn = await page.evaluate<Read>(read('data-m'));
				const [loose, grouped] = [drawn['page-meter'].track, drawn['group-meter'].track];
				expect(loose.alpha).toBeLessThan(1);
				expect(grouped.own).toBe(loose.own);
				expect(loose.composed).not.toBe(loose.behind);
				expect(grouped.composed).not.toBe(grouped.behind);
			} finally {
				await page.close();
			}
		});
	});
}

describe('the rule of the veil in the docs', () => {
	it('is told on the color roles page of the manual', async () => {
		const page = await openManual('foundations/color-roles');
		try {
			const rules = await page.raw.$$eval('main .rules > li', (items) => items.map((item) => item.textContent ?? ''));
			const veil = rules.find((rule) => rule.startsWith('Velo encima de una superficie'));
			expect(veil).toBeDefined();
			expect(veil).toContain('no se invierte dentro de una caja');
			expect(rules.some((rule) => rule.startsWith('Relleno distinto a su contenedor'))).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('is shown in the gallery with every control inside a card', async () => {
		const page = await openPiece('Card');
		try {
			const inside = await page.raw.$$eval('.t-card[data-veil] *', (items) => items.map((item) => [...item.classList].join(' ')));
			for (const control of ['t-input', 't-pill', 't-seg', 't-stepper', 't-days', 't-badge', 't-iconbtn', 't-meters']) expect(inside.some((name) => name.split(' ').includes(control)), control).toBe(true);
		} finally {
			await page.close();
		}
	});
});
