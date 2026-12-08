import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The contrast of the text of each mark against what is under it: its own background, laid over the photo when it lets any through. */
const contrasts = () => {
	const rgba = (color: string) => {
		// color-mix() comes back as color(srgb r g b / a), its channels from 0 to 1
		const srgb = color.startsWith('color(');
		const v = color.replace('srgb', '').match(/[\d.]+/g)!.map(Number);
		const k = srgb ? 255 : 1;
		return { r: v[0] * k, g: v[1] * k, b: v[2] * k, a: v.length > 3 ? v[3] : 1 };
	};
	const over = (top: string, under: string) => {
		const [t, u] = [rgba(top), rgba(under)];
		const mix = (k: 'r' | 'g' | 'b') => t[k] * t.a + u[k] * (1 - t.a);
		return `rgb(${mix('r')}, ${mix('g')}, ${mix('b')})`;
	};
	const lum = (color: string) => {
		const { r, g, b } = rgba(color);
		const [R, G, B] = [r, g, b].map((v) => {
			const c = v / 255;
			return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * R + 0.7152 * G + 0.0722 * B;
	};
	const ratio = (a: string, b: string) => {
		const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
		return (x + 0.05) / (y + 0.05);
	};
	return Object.fromEntries(
		['scheduled', 'running', 'warning', 'expired', 'discount', 'both'].map((id) => {
			const card = document.getElementById(id)!;
			const badge = card.querySelector('.t-card-tag .t-badge')!;
			const photo = getComputedStyle(card.querySelector('.t-card-ph .ph')!).backgroundColor;
			const ground = over(getComputedStyle(badge).backgroundColor, photo);
			return [id, ratio(getComputedStyle(badge).color, ground)];
		})
	);
};

describe('the one mark of a photo card', () => {
	for (const theme of ['light', 'dark']) {
		for (const photo of ['#ffffff', '#111111', '#e0218a', '#1e88e5', '#ffd400']) {
			it(`keeps its text at AA over a ${photo} photo (${theme})`, async () => {
				const page = await openFixture('SellMarkFixture', { theme, props: { photo } });
				try {
					const found = await page.evaluate<Record<string, number>>(`(${contrasts.toString()})()`);
					for (const [id, value] of Object.entries(found)) expect(value, id).toBeGreaterThanOrEqual(4.5);
				} finally {
					await page.close();
				}
			});
		}
	}

	it('sits in the same corner of the photo, 8 from its top and its start, in every size', async () => {
		const page = await openFixture('SellMarkFixture', { width: 422 });
		try {
			for (const id of ['grid', 'feature', 'wide', 'side', 'side-sm']) {
				const photo = await page.rect(`#size-${id} .t-card-ph`);
				const tag = await page.rect(`#size-${id} .t-card-tag`);
				expect([Math.round(tag.left - photo.left), Math.round(tag.top - photo.top)], id).toEqual([8, 8]);
				expect(tag.right, id).toBeLessThanOrEqual(photo.right);
			}
		} finally {
			await page.close();
		}
	});

	it('marks a scheduled item with the clock and its start, mutes its price and takes away its add button', async () => {
		const page = await openFixture('SellMarkFixture');
		try {
			expect(await page.evaluate<number>(`document.querySelectorAll('#scheduled .t-card-tag .t-badge svg').length`)).toBe(1);
			expect(await page.evaluate<string>(`document.querySelector('#scheduled .t-card-tag .t-badge').textContent.trim()`)).toMatch(/\d{1,2}:\d{2}/);
			for (const id of ['scheduled', 'expired']) {
				expect(await page.evaluate<number>(`document.querySelectorAll('#${id} .t-iconbtn').length`), id).toBe(0);
				const muted = await page.style(`#${id} .t-card-price b`, ['color', 'fontWeight']);
				expect(muted.fontWeight, id).toBe('400');
			}
		} finally {
			await page.close();
		}
	});
});
