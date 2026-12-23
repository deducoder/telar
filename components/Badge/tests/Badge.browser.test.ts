import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('compact Badge', () => {
	for (const theme of behaviorThemes) {
		it(`is a 24 px symbol in the tone of its status, with no fill, and the text one keeps its pill (${theme})`, async () => {
			const page = await openFixture('BadgeStatusFixture', { theme });
			try {
				const [compact, full, icon] = await Promise.all([page.rect('#compact .t-badge'), page.rect('#full .t-badge'), page.rect('#compact svg')]);
				expect(compact.width).toBe(24);
				expect(compact.height).toBe(24);
				expect(icon.width, 'the symbol is not smaller than a text one').toBeGreaterThanOrEqual(20);
				expect(full.width, 'with text it is wider').toBeGreaterThan(compact.width);
				const [c, f] = await Promise.all([page.style('#compact .t-badge', ['color', 'backgroundColor']), page.style('#full .t-badge', ['color', 'backgroundColor'])]);
				expect(c.color, 'the same tone').toBe(f.color);
				expect(c.backgroundColor, 'no fill').toBe('rgba(0, 0, 0, 0)');
				expect(f.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
				const strokes = await page.evaluate<string[]>(`[...document.querySelectorAll('#strokes svg')].map((s) => getComputedStyle(s.querySelector('circle, path')).fill)`);
				expect(strokes.length).toBe(8);
				const ends = await Promise.all(['#full .t-badge', '#strokes .t-badge'].map((s) => page.rect(s)));
				expect(ends[1].height).toBe(24);
			} finally {
				await page.close();
			}
		});
	}

	it('keeps its symbol inside a row, at the end, before the chevron', async () => {
		const page = await openFixture('BadgeStatusFixture');
		try {
			const [badge, chevron] = await Promise.all([page.rect('#row .t-badge'), page.rect('#row > .t-ico')]);
			expect(chevron.left - badge.right).toBeCloseTo(16, 0);
		} finally {
			await page.close();
		}
	});
});

describe('the symbols of the eight statuses', () => {
	it('are circles of the same size, 20 of 24, in the middle of their box: what is inside tells them apart', async () => {
		const page = await openFixture('BadgeStatusFixture');
		try {
			// The box of what each symbol draws, its stroke included, in the 24 of the icon
			const drawn = await page.raw.$$eval('#strokes svg', (symbols) =>
				symbols.map((symbol) => {
					const { x, y, width } = (symbol as SVGSVGElement).viewBox.baseVal;
					const boxes = [...symbol.children].map((shape) => {
						const box = (shape as SVGGraphicsElement).getBBox();
						const stroke = shape.hasAttribute('stroke') ? Number(shape.getAttribute('stroke-width')) / 2 : 0;
						return [box.x - stroke, box.y - stroke, box.x + box.width + stroke, box.y + box.height + stroke];
					});
					const edge = (at: number, pick: (...all: number[]) => number) => pick(...boxes.map((box) => box[at]));
					const scale = 24 / width;
					const box = [edge(0, Math.min) - x, edge(1, Math.min) - y, edge(2, Math.max) - x, edge(3, Math.max) - y].map((one) => Math.round(one * scale * 10) / 10);
					return { status: symbol.parentElement!.textContent!.trim(), box };
				})
			);
			expect(drawn).toEqual(['done', 'running', 'waiting', 'scheduled', 'paused', 'failed', 'attention', 'disabled'].map((status) => ({ status, box: [2, 2, 22, 22] })));
		} finally {
			await page.close();
		}
	});
});

describe('a Badge that is a label, not a status', () => {
	const tint = (color: string, part: number) => `color-mix(in srgb, var(${color}) ${part}%, transparent)`;
	const LOOK = {
		neutral: { background: tint('--text', 5), color: 'var(--text)' },
		accent: { background: tint('--accent', 12), color: 'var(--accent)' },
		draft: { background: tint('--text', 5), color: 'var(--text-muted)' }
	};
	for (const theme of ['light', 'dark'] as const) {
		it(`neutral, accent and draft keep their tint, the color of their text and their height, with no border and no symbol (${theme})`, async () => {
			const page = await openFixture('BadgeStatusFixture', { theme });
			try {
				for (const [tone, look] of Object.entries(LOOK)) {
					const { painted, expected } = await page.raw.$$eval(
						'#labels .t-badge',
						(all, { tone, look }) => {
							const badge = all.find((one) => one.textContent!.trim() === tone)!;
							const has = getComputedStyle(badge);
							// What the variables of the theme give in the same place, resolved by the browser
							const probe = document.createElement('i');
							Object.assign(probe.style, look);
							badge.parentElement!.append(probe);
							const { backgroundColor, color } = getComputedStyle(probe);
							probe.remove();
							return {
								painted: { backgroundColor: has.backgroundColor, color: has.color, border: has.borderWidth, shadow: has.boxShadow, height: badge.getBoundingClientRect().height, symbols: badge.children.length, drawn: [getComputedStyle(badge, '::before').content, getComputedStyle(badge, '::after').content] },
								expected: { backgroundColor, color, border: '0px', shadow: 'none', height: 24, symbols: 0, drawn: ['none', 'none'] }
							};
						},
						{ tone, look }
					);
					expect(painted, tone).toEqual(expected);
				}
			} finally {
				await page.close();
			}
		});
	}
});

describe('a running Badge', () => {
	it('keeps its symbol still: in a list many would turn at once', async () => {
		const page = await openFixture('BadgeStatusFixture');
		try {
			expect(await page.raw.$$eval('#said, #said *', (all) => all.flatMap((one) => one.getAnimations({ subtree: true })).length)).toBe(0);
			expect(await page.raw.$$eval('#said .t-badge, #said .t-badge *', (all) => all.map((one) => getComputedStyle(one).animationName))).toEqual(Array(5).fill('none'));
		} finally {
			await page.close();
		}
	});
});

/** The contrast of the text of each badge against the surface it sits on, read from what the page paints. */
const contrasts = (selector: string) => `(() => {
	const rgba = (css) => {
		const n = css.match(/[\\d.]+/g).map(Number);
		const srgb = css.startsWith('color(');
		return [...(srgb ? n.slice(0, 3) : n.slice(0, 3).map((v) => v / 255)), n.length > 3 ? n[3] : 1];
	};
	const light = (c) => {
		const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
		return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
	};
	let surface = document.querySelector('${selector}');
	while (rgba(getComputedStyle(surface).backgroundColor)[3] === 0) surface = surface.parentElement;
	const back = rgba(getComputedStyle(surface).backgroundColor);
	return [...document.querySelectorAll('${selector} .t-badge')].map((badge) => {
		const [hi, lo] = [light(rgba(getComputedStyle(badge).color)), light(back)].sort((a, b) => b - a);
		const symbol = getComputedStyle(badge.querySelector('svg')).color;
		return { label: badge.textContent.trim(), ratio: (hi + 0.05) / (lo + 0.05), symbolIsText: symbol === getComputedStyle(badge).color };
	});
})()`;

describe('plain Badge', () => {
	for (const theme of behaviorThemes) {
		it(`has no fill, the tone of its status, the height of a detail line and a symbol of 16 px (${theme})`, async () => {
			const page = await openFixture('BadgePlainFixture', { theme });
			try {
				const [plain, full, icon] = await Promise.all([page.style('#on-surface .t-badge', ['backgroundColor', 'color', 'height', 'paddingLeft', 'fontSize', 'lineHeight']), page.style('#full .t-badge', ['backgroundColor', 'color']), page.rect('#on-surface svg')]);
				expect(plain.backgroundColor, 'no fill').toBe('rgba(0, 0, 0, 0)');
				expect(plain.height).toBe('18px');
				expect(plain.paddingLeft).toBe('0px');
				expect([plain.fontSize, plain.lineHeight]).toEqual(['13px', '18px']);
				expect(icon.width).toBe(16);
				expect(full.backgroundColor, 'the ordinary one keeps its tint').not.toBe('rgba(0, 0, 0, 0)');
				const [done, attention] = await Promise.all([page.style('#on-surface .t-badge--success', ['color']), page.style('#on-surface .t-badge--danger', ['color'])]);
				expect(done.color).not.toBe(attention.color);
				expect(await page.evaluate<number>(`document.querySelectorAll('#on-surface .t-badge--plain').length`)).toBe(8);
			} finally {
				await page.close();
			}
		});

		it(`reads at AA, its name and its symbol, for the eight statuses on the surface and on the alternate surface (${theme})`, async () => {
			const page = await openFixture('BadgePlainFixture', { theme });
			try {
				for (const place of ['#on-surface', '#on-alt']) {
					const found = await page.evaluate<{ label: string; ratio: number; symbolIsText: boolean }[]>(contrasts(place));
					expect(found.length).toBe(8);
					for (const one of found) {
						expect(one.ratio, `${one.label} on ${place}`).toBeGreaterThanOrEqual(4.5);
						expect(one.symbolIsText, `the symbol of ${one.label} has the color of its name`).toBe(true);
					}
				}
			} finally {
				await page.close();
			}
		});
	}

	it('sits in the detail line of a row or a line that opens nothing, beside its time, with no fill', async () => {
		const page = await openFixture('BadgePlainFixture');
		try {
			for (const where of ['#row', '#line']) {
				const [badge, name, detail, fill] = await Promise.all([page.rect(`${where} .t-badge`), page.rect(`${where} b`), page.rect(`${where} small`), page.style(`${where} .t-badge`, ['backgroundColor'])]);
				expect(badge.top, `${where}: under the name`).toBeGreaterThanOrEqual(name.bottom - 1);
				expect(badge.left, `${where}: at the start of the detail line`).toBeCloseTo(detail.left, 0);
				expect(fill.backgroundColor).toBe('rgba(0, 0, 0, 0)');
			}
			const [row, time] = await Promise.all([page.rect('#row .t-badge'), page.rect('#row small > span:last-child')]);
			expect(time.left).toBeGreaterThan(row.right);
			expect(Math.abs(time.top + time.height / 2 - (row.top + row.height / 2))).toBeLessThan(2);
		} finally {
			await page.close();
		}
	});
});

describe('a Badge with the role of a status or a timer', () => {
	it('looks the same as one without it', async () => {
		const page = await openFixture('BadgeStatusFixture');
		try {
			const look = ['color', 'backgroundColor', 'font', 'padding', 'borderRadius'];
			for (const [told, quiet, role] of [['#said', '#silent', 'status'], ['#timed', '#untimed', 'timer']]) {
				expect(await page.raw.getAttribute(`${told} .t-badge`, 'role')).toBe(role);
				const [a, b] = [await page.rect(`${told} .t-badge`), await page.rect(`${quiet} .t-badge`)];
				expect([a.width, a.height]).toEqual([b.width, b.height]);
				expect(await page.style(`${told} .t-badge`, look)).toEqual(await page.style(`${quiet} .t-badge`, look));
			}
		} finally {
			await page.close();
		}
	});
});
