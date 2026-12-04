import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const fills = `(() => {
	const bg = (el) => getComputedStyle(el).backgroundColor;
	const q = (s) => document.querySelector(s);
	return {
		surface: bg(document.querySelector('.telar')),
		piece: bg(q('#row')),
		free: bg(q('#free')),
		neutral: bg(q('#row .t-badge:not([class*="t-badge--"])')),
		muted: bg(q('#row .t-badge--muted')),
		accent: bg(q('#row .t-badge--accent')),
		group: bg(q('#group .t-badge')),
		card: bg(q('#card .t-badge')),
		choice: bg(q('#choice .t-badge'))
	};
})()`;

describe('the neutral and muted badge inside a filled piece', () => {
	for (const theme of behaviorThemes) {
		it(`is the same veil as alone, not the surface nor the fill of the piece (${theme})`, async () => {
			const page = await openFixture('BadgeFixture', { theme });
			try {
				const f = await page.evaluate<Record<string, string>>(fills);
				expect(f.piece).not.toBe(f.surface);
				expect(f.free, 'alone it is a veil, not the fill of a piece').not.toBe(f.piece);
				for (const where of ['neutral', 'muted', 'group', 'card', 'choice']) expect(f[where], where).toBe(f.free);
				expect(f.accent, 'accent keeps its tint').not.toBe(f.free);
			} finally {
				await page.close();
			}
		});
	}
});

describe('a badge inside a link row of two lines', () => {
	it('stays on one line: its icon beside its text, 24 px tall as outside the row', async () => {
		const page = await openFixture('BadgeFixture');
		try {
			const [badge, icon, label, free, name, detail] = await Promise.all(['#link-badge', '#link-icon', '#link-label', '#free', '#link-text b', '#link-text small'].map((s) => page.rect(s)));
			expect(badge.height, 'the badge is as tall as one outside the row').toBe(free.height);
			expect(icon.top + icon.height / 2, 'the icon and the text share a line').toBeCloseTo(label.top + label.height / 2, 0);
			expect(icon.right, 'the icon is before the text').toBeLessThanOrEqual(label.left);
			expect(detail.top, 'the detail stays below the name').toBeGreaterThanOrEqual(name.bottom);
		} finally {
			await page.close();
		}
	});
});

describe('the badge of a row', () => {
	it('ends every row at the same edge, before its chevron or menu, whatever the length of the name or the badge', async () => {
		const page = await openFixture('BadgeFixture');
		try {
			const badge = (id: string) => page.rect(`#${id} .t-badge`);
			const [short, long] = await Promise.all([badge('end-short'), badge('end-long')]);
			expect(Math.abs(short.right - long.right), 'the badges end at the same x').toBeLessThan(1);
			const chevron = await page.rect('#end-short .t-ico');
			expect(chevron.left - short.right, 'the chevron follows the badge at the gap of the row').toBeCloseTo(16, 0);
			const [bare, row] = await Promise.all([badge('end-bare'), page.rect('#end-bare')]);
			expect(row.right - bare.right, 'without chevron the badge is against the padding of the row').toBeCloseTo(8, 0);
			const [menuBadge, menuLink, menuButton] = await Promise.all([badge('end-menu'), page.rect('#end-menu .t-dl-row'), page.rect('#end-menu .t-iconbtn')]);
			expect(menuLink.right - menuBadge.right, 'with a menu the badge ends at the padding of the row').toBeCloseTo(8, 0);
			expect(menuBadge.right).toBeLessThanOrEqual(menuButton.left);
			const [line, lineBox] = await Promise.all([page.rect('#line-badge'), page.rect('#line-row')]);
			expect(lineBox.right - line.right, 'in a line it is against the right edge').toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('at 320 px lets a long name go to a second line and keeps the badge whole on one', async () => {
		const page = await openFixture('BadgeFixture', { width: 320 });
		try {
			const [name, badge, chevron] = await Promise.all([page.rect('#narrow-name'), page.rect('#narrow-badge'), page.rect('#narrow-row .t-ico')]);
			expect(name.height, 'the name takes more than one line').toBeGreaterThan(24);
			expect(badge.height, 'the badge is one line').toBe(24);
			expect(badge.width, 'the badge keeps its text').toBeGreaterThan(100);
			expect(badge.right).toBeLessThanOrEqual(chevron.left);
		} finally {
			await page.close();
		}
	});

	it('sits at the top right of the head of a card', async () => {
		const page = await openFixture('BadgeFixture');
		try {
			const [badge, head, title] = await Promise.all([page.rect('#state-badge'), page.rect('#state-card .t-card-head'), page.rect('#state-title')]);
			expect(head.right - badge.right, 'at the right edge of the head').toBeLessThan(1);
			expect(badge.top - head.top, 'at the top of the head').toBeLessThan(title.height);
			expect(badge.left).toBeGreaterThanOrEqual(title.right);
		} finally {
			await page.close();
		}
	});
});

describe('the symbol alone in a link row', () => {
	const label = (selector: string) => `(() => getComputedStyle(document.querySelector('${selector}'), '::after').content)()`;

	it('ends every row at the same edge, before the chevron', async () => {
		const page = await openFixture('BadgeFixture');
		try {
			const [one, two, chevron] = await Promise.all([page.rect('#sym-one .t-badge'), page.rect('#sym-two .t-badge'), page.rect('#sym-one > .t-ico')]);
			expect(Math.abs(one.right - two.right), 'the symbols end at the same x').toBeLessThan(1);
			expect(chevron.left - one.right).toBeCloseTo(16, 0);
			expect(await page.attribute('#sym-two .t-badge', 'aria-label'), 'a screen reader says the name').toBe('Requiere atención');
			expect(await page.attribute('#sym-two .t-badge', 'role')).toBe('img');
		} finally {
			await page.close();
		}
	});

	for (const theme of behaviorThemes) {
		it(`with a cursor, shows the name of the status over the symbol and nothing else (${theme})`, async () => {
			const page = await openFixture('BadgeFixture', { theme });
			try {
				expect(await page.evaluate<string>(label('#sym-badge')), 'before the cursor there is nothing').toMatch(/^(none|normal)$/);
				await page.raw.locator('#sym-badge').hover();
				expect(await page.evaluate<string>(label('#sym-badge'))).toBe('"Hecho"');
				const [tip, fill] = await Promise.all([page.evaluate<{ pointer: string; position: string }>(`(() => { const s = getComputedStyle(document.querySelector('#sym-badge'), '::after'); return { pointer: s.pointerEvents, position: s.position }; })()`), page.style('#sym-badge', ['backgroundColor'])]);
				expect(tip.pointer, 'it never takes the press').toBe('none');
				expect(tip.position).toBe('absolute');
				expect(fill.backgroundColor, 'the symbol keeps no fill').toBe('rgba(0, 0, 0, 0)');
				expect(await page.evaluate<number>(`document.querySelectorAll('#symbols a button, #symbols a a, #symbols a [tabindex]').length`), 'no control inside the link').toBe(0);
			} finally {
				await page.close();
			}
		});
	}

	it('on a touch screen shows nothing and the press only opens the row', async () => {
		const page = await openFixture('BadgeFixture', { touch: true });
		try {
			await page.raw.locator('#sym-badge').tap();
			expect(await page.evaluate<string>(label('#sym-badge'))).toMatch(/^(none|normal)$/);
			expect(await page.evaluate<string>('location.hash'), 'the row opened its detail').toBe('#opened');
		} finally {
			await page.close();
		}
	});
});
