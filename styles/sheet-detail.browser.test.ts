import { PNG } from 'pngjs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 1600 } as const;

/** Where the status sits in the head of a sheet, its colors, its contrast on the sheet and the space of the sheet. */
const read = (id: string) => {
	const sheet = document.getElementById(id)!;
	const rgb = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
	const lum = (color: string) => {
		const [r, g, b] = rgb(color).map((v) => {
			const c = v / 255;
			return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const contrast = (a: string, b: string) => {
		const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
		return (x + 0.05) / (y + 0.05);
	};
	const surface = getComputedStyle(sheet).backgroundColor;
	const rect = (el: Element) => el.getBoundingClientRect();
	const title = rect(sheet.querySelector('.t-sheet-head h4')!);
	const badge = sheet.querySelector('.t-sheet-sub > .t-badge');
	const rest = sheet.querySelector('.t-sheet-sub > span:last-child');
	const head = rect(sheet.querySelector('.t-sheet-head')!);
	const blocks = [...sheet.querySelectorAll('.body > .block')].map(rect);
	const decide = rect(sheet.querySelector('.body > .t-decide > .t-btn')!);
	const tone = badge && getComputedStyle(sheet).getPropertyValue(`--${[...badge.classList].find((c) => /--(warning|success|danger)$/.test(c))!.split('--')[1]}`).trim();
	const probe = document.createElement('span');
	if (tone) probe.style.color = tone;
	document.body.append(probe);
	const toneColor = getComputedStyle(probe).color;
	probe.remove();
	return {
		badge: badge && {
			below: rect(badge).top >= title.bottom - 0.5,
			middle: Math.abs(rect(badge).top + rect(badge).height / 2 - (rect(rest!).top + rect(rest!).height / 2)),
			centered: Math.abs((rect(badge).left + rect(rest!).right) / 2 - (title.left + title.right) / 2),
			color: getComputedStyle(badge).color,
			icon: getComputedStyle(badge.querySelector('.t-ico')!).color,
			background: getComputedStyle(badge).backgroundColor,
			tone: toneColor,
			contrast: contrast(getComputedStyle(badge).color, surface)
		},
		space: { head: Math.round(blocks[0].top - head.bottom), between: Math.round(blocks[1].top - blocks[0].bottom), decide: Math.round(decide.top - blocks[1].bottom) }
	};
};

/** The boxes of a detail line of one row: what separates its status from the text after the dot, and where the row sits. */
const row = (id: string) => {
	const sheet = document.getElementById(id)!;
	const line = sheet.querySelector('.t-sheet-sub')!;
	const badge = line.firstElementChild!.getBoundingClientRect();
	const rest = line.querySelector(':scope > span:last-child')!;
	// The first letter after the dot, however the dot is written or drawn.
	const walker = document.createTreeWalker(rest, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	let found = false;
	for (let node = walker.nextNode() as Text | null; node && !found; node = walker.nextNode() as Text | null) {
		const at = node.data.search(/[^·\s]/);
		if (at < 0) continue;
		range.setStart(node, at);
		range.setEnd(node, at + 1);
		found = true;
	}
	const probe = document.createElement('span');
	probe.textContent = '· ';
	probe.style.whiteSpace = 'pre';
	rest.parentElement!.after(probe);
	const dot = probe.getBoundingClientRect().width;
	probe.remove();
	const title = sheet.querySelector('.t-sheet-head h4')!.getBoundingClientRect();
	return {
		height: line.getBoundingClientRect().height,
		gap: range.getBoundingClientRect().left - badge.right - dot,
		off: (badge.left + rest.getBoundingClientRect().right) / 2 - (title.left + title.right) / 2
	};
};

/** The lines of a subtitle: the box of its status and of the rest, and what each line of text starts with. */
const lines = (id: string) => {
	const line = document.querySelector(`#${id} .t-sheet-sub`)!;
	const badge = line.firstElementChild!.getBoundingClientRect();
	const rest = line.querySelector(':scope > span:last-child')!.getBoundingClientRect();
	const starts: { top: number; char: string }[] = [];
	const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
		for (let at = 0; at < node.data.length; at++) {
			if (!node.data[at].trim()) continue;
			range.setStart(node, at);
			range.setEnd(node, at + 1);
			const box = range.getBoundingClientRect();
			const top = Math.floor((box.top + box.height / 2 - line.getBoundingClientRect().top) / 18);
			if (!starts.some((one) => one.top === top)) starts.push({ top, char: node.data[at] });
		}
	}
	const title = document.querySelector(`#${id} .t-sheet-head h4`)!.getBoundingClientRect();
	const column = line.parentElement!.getBoundingClientRect();
	const middle = (box: DOMRect) => (box.left + box.right) / 2 - (title.left + title.right) / 2;
	return {
		height: line.getBoundingClientRect().height,
		badge: { top: badge.top - line.getBoundingClientRect().top, off: middle(badge) },
		rest: { top: rest.top - line.getBoundingClientRect().top, height: rest.height, off: middle(rest) },
		starts: starts.map((one) => one.char),
		beside: { x: badge.right + 0.5, y: badge.top, width: column.right - badge.right - 0.5, height: badge.height }
	};
};

/** How many pixels of a piece of the screen differ from its first one: what is drawn on the surface there. */
const drawn = async (page: Awaited<ReturnType<typeof openFixture>>, clip: { x: number; y: number; width: number; height: number }) => {
	const { data } = PNG.sync.read(await page.raw.screenshot({ clip, fullPage: true }));
	let count = 0;
	for (let at = 0; at < data.length; at += 4) if (Math.abs(data[at] - data[0]) + Math.abs(data[at + 1] - data[1]) + Math.abs(data[at + 2] - data[2]) > 24) count++;
	return count;
};

for (const theme of behaviorThemes) {
	describe(`a detail sheet (${theme})`, () => {
		it('puts its status under the title, in the detail line and centered with it, in its tone, unfilled and with AA contrast', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				for (const id of ['warning', 'success', 'danger']) {
					const { badge } = await page.raw.evaluate(read, id);
					expect(badge, id).toMatchObject({ below: true, background: 'rgba(0, 0, 0, 0)' });
					expect(badge!.middle, id).toBeLessThanOrEqual(1);
					expect(badge!.centered, id).toBeLessThanOrEqual(1);
					expect([badge!.color, badge!.icon], id).toEqual([badge!.tone, badge!.tone]);
					expect(badge!.contrast, id).toBeGreaterThanOrEqual(4.5);
				}
			} finally {
				await page.close();
			}
		});

		it('keeps a subtitle that fits one line as status, dot and time in a row', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				for (const id of ['warning', 'success', 'danger', 'bare']) {
					const { height, gap, off } = await page.raw.evaluate(row, id);
					expect(height, id).toBe(22);
					expect(Math.abs(gap - 6), id).toBeLessThanOrEqual(0.5);
					expect(Math.abs(off), id).toBeLessThanOrEqual(0.5);
				}
			} finally {
				await page.close();
			}
		});

		it('leaves the status alone on its line and the rest below, with no dot, when the subtitle does not fit one', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				const { height, badge, rest, starts, beside } = await page.raw.evaluate(lines, 'long');
				expect(height).toBe(44);
				expect([badge.top, rest.top, rest.height]).toEqual([0, 22, 22]);
				expect(Math.abs(badge.off)).toBeLessThanOrEqual(0.5);
				expect(Math.abs(rest.off)).toBeLessThanOrEqual(0.5);
				expect(starts).toEqual(['E', 'E']);
				expect(await drawn(page, beside)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('breaks the rest of a subtitle inside only when it does not fit a line of its own', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				const { height, rest, starts, beside } = await page.raw.evaluate(lines, 'longer');
				expect(rest).toMatchObject({ top: 22, height: 44 });
				expect(height).toBe(66);
				expect(starts).toHaveLength(3);
				expect(starts).not.toContain('·');
				expect(await drawn(page, beside)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('draws the dot of a subtitle that fits one line in the muted color of the line, not in the tone of the status', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				const read = await page.raw.evaluate(() => {
					const line = document.querySelector('#warning .t-sheet-sub')!;
					const sep = line.querySelector(':scope > .t-sheet-sub-sep')!;
					const badge = line.querySelector(':scope > .t-badge')!.getBoundingClientRect();
					const rest = line.querySelector(':scope > span:last-child')!.getBoundingClientRect();
					return {
						color: getComputedStyle(sep, '::after').color,
						muted: getComputedStyle(line).color,
						clip: { x: badge.right + 0.5, y: badge.top, width: rest.left - badge.right - 1, height: badge.height }
					};
				});
				expect(read.color).toBe(read.muted);
				expect(await drawn(page, read.clip)).toBeGreaterThan(0);
			} finally {
				await page.close();
			}
		});

		it('draws the dot after a status that is not itself a badge: plain text, or a badge inside another element', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				for (const id of ['text', 'wrapped']) {
					const { height, gap, off } = await page.raw.evaluate(row, id);
					expect(height, id).toBe(22);
					expect(Math.abs(gap - 6), id).toBeLessThanOrEqual(0.5);
					expect(Math.abs(off), id).toBeLessThanOrEqual(0.5);
					const { beside, rest } = await page.raw.evaluate(lines, id);
					expect(rest.top, id).toBe(0);
					const between = await page.raw.evaluate((id) => document.querySelector(`#${id} .t-sheet-sub > span:last-child`)!.getBoundingClientRect().left, id);
					expect(await drawn(page, { ...beside, width: between - beside.x - 0.5 }), id).toBeGreaterThan(0);
				}
				for (const id of ['text-long', 'wrapped-long']) {
					const { height, badge, rest, starts, beside } = await page.raw.evaluate(lines, id);
					expect([height, rest.top, rest.height], id).toEqual([44, 22, 22]);
					// A status of text is an inline box, shorter than its line: its top is up to a pixel and a half into it.
					expect(Math.abs(badge.top), id).toBeLessThanOrEqual(1.5);
					expect(starts, id).toEqual(['E', 'E']);
					expect(await drawn(page, beside), id).toBe(0);
				}
			} finally {
				await page.close();
			}
		});

		it('draws no dot and no space when no status is drawn before the separator', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				const read = await page.raw.evaluate(() => {
					const line = document.querySelector('#none .t-sheet-sub')!;
					const rest = line.querySelector(':scope > span:last-child')!.getBoundingClientRect();
					const box = line.getBoundingClientRect();
					return { height: box.height, space: box.width - rest.width, text: (line as HTMLElement).innerText.trim() };
				});
				expect(read).toEqual({ height: 22, space: 0, text: 'En persona · 10:42' });
			} finally {
				await page.close();
			}
		});

		it('frames its content with 24 under the head, 16 between blocks and 24 before the decisions; an edit sheet keeps 16 under its head', async () => {
			const page = await openFixture('SheetDetailStyleFixture', { ...phone, theme });
			try {
				expect((await page.raw.evaluate(read, 'warning')).space).toEqual({ head: 24, between: 16, decide: 24 });
				expect((await page.raw.evaluate(read, 'edit')).space.head).toBe(16);
			} finally {
				await page.close();
			}
		});
	});
}
