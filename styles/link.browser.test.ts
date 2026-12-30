import { afterAll, describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import { closeHarness, openFixture, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

describe('a button with .t-link', () => {
	it('makes any button with .t-link look like a link', async () => {
		const page = await openFixture('ToastFixture');
		try {
			const bare = await page.raw.evaluate(() => {
				const style = getComputedStyle(document.querySelector('#bare')!);
				return { background: style.backgroundColor, border: style.borderTopWidth, cursor: style.cursor };
			});
			expect(bare).toEqual({ background: 'rgba(0, 0, 0, 0)', border: '0px', cursor: 'pointer' });
		} finally {
			await page.close();
		}
	});
});

/** A page of links with their focus at once, since what is read is how it looks when it has come. */
async function open(theme: 'light' | 'dark' = 'light'): Promise<FixturePage> {
	const page = await openFixture('LinkFocusFixture', { theme, width: 390, height: 1300 });
	await page.raw.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
	return page;
}

/** Gives the focus as the keyboard does: WebKit shows its ring only after a key. */
async function focus(page: FixturePage, selector: string): Promise<void> {
	await page.raw.keyboard.press('Shift');
	await page.raw.locator(selector).focus();
}

/** The ring of a link that is alone and its text, from the top of the page. The ring is a pseudo-element, so it is read from what the screen draws. */
async function around(page: FixturePage, selector: string) {
	const text = () =>
		page.raw.locator(selector).evaluate((one) => {
			const range = document.createRange();
			const words = [...one.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim())!;
			range.selectNodeContents(words);
			const own = one.getBoundingClientRect();
			// The boxes of the letters are smaller than their line, which is what the ring goes around
			const line = parseFloat(getComputedStyle(one).lineHeight);
			const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
			const { top, bottom, left } = range.getBoundingClientRect();
			return { middle: (top + bottom) / 2, height: lines * line, lines, left, box: [own.left, own.top, own.width, own.height] };
		});
	const rest = await text();
	const [x, y, w, h] = rest.box;
	const clip = { x: x - 10, y: Math.floor(y - 20), width: w + 20, height: Math.ceil(h + 40) };
	const shoot = async () => PNG.sync.read(await page.raw.screenshot({ clip }));
	const before = await shoot();
	await focus(page, selector);
	expect(await text(), `${selector} moves`).toEqual(rest);
	const after = await shoot();
	const scale = before.height / clip.height;
	// What changes at the left of the box is only its ring, 6 away: its side, from its top to its bottom
	const changed: number[] = [];
	for (let row = 0; row < before.height; row++)
		for (let column = 0; column < (w / 2) * scale; column++) {
			const at = (row * before.width + column) * 4;
			if ([0, 1, 2].some((i) => Math.abs(before.data[at + i] - after.data[at + i]) > 40)) {
				changed.push(row);
				break;
			}
		}
	const [top, bottom] = [clip.y + Math.min(...changed) / scale, clip.y + (Math.max(...changed) + 1) / scale];
	return { height: Math.round(bottom - top), over: rest.middle - rest.height / 2 - top, under: bottom - rest.middle - rest.height / 2, lines: rest.lines };
}

describe('the ring of a link that is alone', () => {
	it.each([
		['one', 1, 30],
		['icon', 1, 30],
		['tall', 1, 30],
		['foot-one', 1, 30],
		['col-one', 1, 30],
		['strip-one', 1, 30],
		['two', 2, 54],
		['three', 3, 78],
		['foot-two', 2, 48],
		['col-two', 2, 52],
		['strip-two', 2, 48]
	])('goes around all its lines, and measures 30 with one: %s', async (id, lines, height) => {
		const page = await open();
		try {
			const ring = await around(page, `#${id}`);
			expect(ring).toMatchObject({ lines, height });
			// As much over its text as under it
			expect(Math.abs(ring.over - ring.under)).toBeLessThanOrEqual(1.5);
		} finally {
			await page.close();
		}
	});
});

describe('the ring of a link inside a paragraph', () => {
	it.each(['signs', 'footed', 'mini', 'strip'])('is as tall as its text, also in a footer, whose other links are touched in 44: %s', async (id) => {
		const page = await open();
		try {
			await focus(page, `#${id} a`);
			const link = await page.style(`#${id} a`, ['display', 'outlineStyle', 'outlineOffset']);
			expect(link).toEqual({ display: 'inline', outlineStyle: 'solid', outlineOffset: '0px' });
			expect((await page.rect(`#${id} a`)).height).toBeLessThan(30);
		} finally {
			await page.close();
		}
	});

	it.each(
		(['light', 'dark'] as const).flatMap((theme) => ['signs', 'letters', 'small', 'lines', 'footed'].map((id) => [id, theme] as const))
	)('leaves whole the signs and the letters next to it: %s (%s)', async (id, theme) => {
		const page = await open(theme);
		try {
			// The character before the link and the one after it
			const signs = await page.raw.locator(`#${id}`).evaluate((text) => {
				const link = text.querySelector('a')!;
				return [link.previousSibling as Text, link.nextSibling as Text].map((node, i) => {
					const range = document.createRange();
					const at = i ? 0 : node.length - 1;
					range.setStart(node, at);
					range.setEnd(node, at + 1);
					const { left, top, width, height } = range.getBoundingClientRect();
					return { x: left, y: top, width, height };
				});
			});
			const shoot = () => Promise.all(signs.map(async (clip) => PNG.sync.read(await page.raw.screenshot({ clip }))));
			const rest = await shoot();
			await focus(page, `#${id} a`);
			const focused = await shoot();
			for (const [i, before] of rest.entries()) {
				const ground = before.data.subarray(0, 3);
				const from = (data: Uint8Array, at: number) => Math.max(...[0, 1, 2].map((part) => Math.abs(data[at + part] - ground[part])));
				let [ink, read, kept] = [0, 0, 0];
				for (let at = 0; at < before.data.length; at += 4) {
					if (from(before.data, at) < 128) continue;
					ink++;
					if (from(focused[i].data, at) >= 128) read++;
					if ([0, 1, 2].every((part) => Math.abs(before.data[at + part] - focused[i].data[at + part]) < 24)) kept++;
				}
				expect(ink, `ink of sign ${i}`).toBeGreaterThan(5);
				expect(read, `sign ${i}`).toBe(ink);
				// And in its own color: the ring only meets the tips of a parenthesis, which come up to the link, and never goes along it
				expect(kept / ink, `sign ${i}`).toBeGreaterThan(0.75);
			}
		} finally {
			await page.close();
		}
	});
});
