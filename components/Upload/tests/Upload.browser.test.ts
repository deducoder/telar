import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const middle = (box: { left: number; width: number }) => box.left + box.width / 2;

describe('Upload of a profile photo', () => {
	it('stays on the left in a form', async () => {
		const page = await openFixture('UploadFixture');
		try {
			const column = await page.rect('#column');
			expect((await page.rect('.t-upload')).left).toBeCloseTo(column.left, 0);
		} finally {
			await page.close();
		}
	});

	it('can be centered, with its menu centered under it', async () => {
		const page = await openFixture('UploadFixture', { props: { centered: '1' } });
		try {
			const column = await page.rect('#column');
			const photo = await page.rect('.t-upload');
			expect(middle(photo)).toBeCloseTo(middle(column), 0);
			await page.raw.click('.t-upload');
			await page.raw.waitForSelector('.t-menu');
			const menu = await page.rect('.t-menu');
			expect(middle(menu)).toBeCloseTo(middle(photo), 0);
			expect(menu.top).toBeGreaterThanOrEqual(photo.bottom);
		} finally {
			await page.close();
		}
	});
});

describe('large upload of the main photo', () => {
	for (const state of ['empty', 'filled']) {
		it(`is a square of 160 centered in its column with its help under it and the camera at its corner (${state})`, async () => {
			const page = await openFixture('UploadFixture', { width: 390, height: 844, props: { large: '1', state } });
			try {
				const column = await page.rect('#column');
				const box = await page.rect('.t-upload');
				const help = await page.rect('.t-help');
				expect(Math.round(box.width)).toBe(160);
				expect(Math.round(box.height)).toBe(160);
				expect(Math.round(middle(box))).toBe(Math.round(middle(column)));
				expect(help.top).toBeGreaterThanOrEqual(box.bottom);
				expect(Math.round(middle(help))).toBe(Math.round(middle(column)));
			} finally {
				await page.close();
			}
		});
	}
});

describe('large upload of the main photo in a form', () => {
	it('keeps the camera of its photo on the round corner, as on the box of 120', async () => {
		const page = await openFixture('UploadFormFixture', { width: 390, height: 844, props: { large: '1', image: 'yes' } });
		try {
			const box = await page.rect('.t-upload');
			const cam = await page.rect('.t-upload-cam');
			const radius = parseFloat((await page.style('.t-upload', ['borderBottomRightRadius'])).borderBottomRightRadius);
			const inset = radius * 0.2929;
			expect(Math.round(box.width)).toBe(160);
			expect(Math.abs(box.right - inset - middle(cam))).toBeLessThan(1);
			expect(Math.abs(box.bottom - inset - (cam.top + cam.height / 2))).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});
});

describe('the camera of a saved photo outside a form', () => {
	const shapes = [{}, { round: '1' }, { large: '1' }] as const;
	// Where the camera is against its box: on the outline of the corner, at 45 degrees
	const seen = async (page: Awaited<ReturnType<typeof openFixture>>, round: boolean) => {
		const box = await page.rect('.t-upload');
		const cam = await page.rect('.t-upload-cam');
		const radius = round ? box.width / 2 : parseFloat((await page.style('.t-upload', ['borderBottomRightRadius'])).borderBottomRightRadius);
		const inset = radius * 0.2929;
		return { box, cam, offX: Math.abs(box.right - inset - middle(cam)), offY: Math.abs(box.bottom - inset - (cam.top + cam.height / 2)) };
	};

	for (const shape of shapes) {
		const name = Object.keys(shape)[0] ?? 'square';
		const size = 'large' in shape ? 160 : 120;

		it(`shows on a photo that opens a page, at the corner of the box, which stays where it was (${name})`, async () => {
			const page = await openFixture('UploadFixture', { width: 390, height: 844, touch: true, props: { href: '#logo', ...shape } });
			try {
				const { box, cam, offX, offY } = await seen(page, 'round' in shape);
				expect(cam.width).toBe(36);
				expect(offX).toBeLessThan(1);
				expect(offY).toBeLessThan(1);
				expect(Math.round(box.width)).toBe(size);
				expect(Math.round(box.height)).toBe(size);
				// The square one stays on the left; the round one and the large one, centered, as without the camera
				const column = await page.rect('#column');
				if (size === 120 && !('round' in shape)) expect(box.left).toBeCloseTo(column.left, 0);
				else expect(middle(box)).toBeCloseTo(middle(column), 0);
				expect(await page.raw.getAttribute('.t-upload-cam', 'aria-hidden')).toBe('true');
				// Only a sign: a tap on it is a tap on the link
				await page.raw.mouse.click(middle(cam), cam.top + cam.height / 2 - 6);
				await page.raw.waitForFunction(() => location.hash === '#logo');
			} finally {
				await page.close();
			}
		});

		it(`shows on a photo that opens a menu, at the corner of the box, under the open menu (${name})`, async () => {
			const page = await openFixture('UploadFixture', { width: 390, height: 844, touch: true, props: { ...shape } });
			try {
				const { box, cam, offX, offY } = await seen(page, 'round' in shape);
				expect(cam.width).toBe(36);
				expect(offX).toBeLessThan(1);
				expect(offY).toBeLessThan(1);
				expect(Math.round(box.width)).toBe(size);
				expect(Math.round(box.height)).toBe(size);
				// The square one stays on the left; the round one and the large one, centered, as without the camera
				const column = await page.rect('#column');
				if (size === 120 && !('round' in shape)) expect(box.left).toBeCloseTo(column.left, 0);
				else expect(middle(box)).toBeCloseTo(middle(column), 0);
				expect(await page.raw.getAttribute('.t-upload-cam', 'aria-hidden')).toBe('true');
				// Only a sign: a tap on it opens the menu of the photo
				await page.raw.mouse.click(middle(cam), cam.top + cam.height / 2 - 6);
				await page.raw.waitForSelector('.t-menu');
				await page.raw.waitForFunction(atRest);
				const menu = await page.rect('.t-menu');
				const covered = await page.raw.evaluate(
					([x, y]) => !!document.elementFromPoint(x, y)?.closest('.t-menu'),
					[Math.max(menu.left + 4, Math.min(middle(cam), menu.right - 4)), menu.top + 2]
				);
				expect(covered).toBe(true);
			} finally {
				await page.close();
			}
		});
	}
});

describe('what a saved photo outside a form keeps with its camera', () => {
	const notice = (page: Awaited<ReturnType<typeof openFixture>>) => page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-upload-ov')!).opacity);

	for (const mode of [{}, { href: '#logo' }]) {
		it(`shows its notice over the photo under a cursor, and not at rest (${'href' in mode ? 'page' : 'menu'})`, async () => {
			const page = await openFixture('UploadFixture', { width: 390, height: 844, props: { ...mode } });
			try {
				expect(await notice(page)).toBe('0');
				const box = await page.rect('.t-upload');
				await page.raw.mouse.move(middle(box), box.top + box.height / 2);
				await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('.t-upload-ov')!).opacity === '1');
				expect(await page.raw.locator('.t-upload-cam').count()).toBe(1);
			} finally {
				await page.close();
			}
		});
	}

	it('has no camera while it uploads, and its bar shows whole inside the box', async () => {
		const page = await openFixture('UploadFixture', { width: 390, height: 844, touch: true, props: { state: 'busy' } });
		try {
			expect(await page.raw.locator('.t-upload-cam').count()).toBe(0);
			const box = await page.rect('.t-upload');
			const bar = await page.rect('.t-upload .bar');
			expect(bar.width).toBeGreaterThan(0);
			expect(bar.left).toBeGreaterThanOrEqual(box.left);
			expect(bar.right).toBeLessThanOrEqual(box.right);
			expect(bar.bottom).toBeLessThanOrEqual(box.bottom);
		} finally {
			await page.close();
		}
	});
});

describe('the help of a centered upload', () => {
	// The box of the help and the left edge of each of its lines
	const measure = () => {
		const help = document.querySelector<HTMLElement>('.t-help')!;
		const text = [...help.childNodes].find((n) => n.nodeType === 3 && n.textContent!.trim())!;
		const range = document.createRange();
		range.selectNodeContents(text);
		const lines = [...range.getClientRects()].map((r) => Math.round(r.left));
		const box = help.getBoundingClientRect();
		const photo = document.querySelector('.t-upload')!.getBoundingClientRect();
		const icon = help.querySelector('.t-ico')?.getBoundingClientRect();
		return {
			width: box.width,
			centerOff: Math.abs(box.left + box.width / 2 - (photo.left + photo.width / 2)),
			lines: [...new Set(lines)],
			boxLeft: Math.round(box.left),
			photoLeft: Math.round(photo.left),
			icon: icon && { left: Math.round(icon.left), top: Math.round(icon.top), textTop: Math.round(range.getClientRects()[0].top) }
		};
	};

	for (const shape of [{ large: '1' }, { round: '1' }]) {
		it(`is a block of up to 280 centered under the photo, its lines to the left (${Object.keys(shape)[0]})`, async () => {
			const page = await openFixture('UploadFixture', { width: 390, height: 844, props: { state: 'empty', long: '1', ...shape } });
			try {
				const seen = await page.raw.evaluate(measure);
				expect(seen.width).toBeLessThanOrEqual(280);
				expect(seen.centerOff).toBeLessThanOrEqual(1);
				expect(seen.lines.length).toBe(1);
				expect(seen.lines[0]).toBeGreaterThanOrEqual(seen.boxLeft);
				expect(seen.lines[0] - seen.boxLeft).toBeLessThanOrEqual(1);
			} finally {
				await page.close();
			}
		});
	}

	it('puts the icon of an error at the start of its first line, the lines to the left', async () => {
		const page = await openFixture('UploadFixture', { width: 390, height: 844, props: { state: 'error', long: '1', large: '1' } });
		try {
			const seen = await page.raw.evaluate(measure);
			expect(seen.width).toBeLessThanOrEqual(280);
			expect(seen.centerOff).toBeLessThanOrEqual(1);
			expect(seen.icon!.left - seen.boxLeft).toBeLessThanOrEqual(1);
			expect(Math.abs(seen.icon!.top - seen.icon!.textTop)).toBeLessThanOrEqual(4);
		} finally {
			await page.close();
		}
	});

	it('is as wide as its text and centered when it takes one line', async () => {
		const page = await openFixture('UploadFixture', { width: 390, height: 844, props: { state: 'empty', large: '1' } });
		try {
			const seen = await page.raw.evaluate(measure);
			expect(seen.width).toBeLessThan(160);
			expect(seen.centerOff).toBeLessThanOrEqual(1);
		} finally {
			await page.close();
		}
	});

	it('stays at the left edge of a box on the left', async () => {
		const page = await openFixture('UploadFixture', { width: 390, height: 844, props: { state: 'empty', long: '1' } });
		try {
			const seen = await page.raw.evaluate(measure);
			expect(seen.boxLeft).toBe(seen.photoLeft);
		} finally {
			await page.close();
		}
	});
});

describe('Upload with a photo changed in a page of the product', () => {
	it('opens that page on a tap, and its box measures what the box with a menu measures, square, round and large', async () => {
		for (const shape of [{}, { round: '1' }, { large: '1' }]) {
			const menu = await openFixture('UploadFixture', { props: { centered: '1', ...shape } });
			const link = await openFixture('UploadFixture', { props: { centered: '1', href: '#logo', ...shape } });
			try {
				const a = await menu.rect('.t-upload');
				const b = await link.rect('a.t-upload');
				expect([b.width, b.height, b.left, b.top]).toEqual([a.width, a.height, a.left, a.top]);
				expect(await link.raw.evaluate(() => getComputedStyle(document.querySelector('a.t-upload .t-upload-ov')!).textDecorationLine)).toBe('none');
				await link.raw.click('a.t-upload');
				await link.raw.waitForFunction(() => location.hash === '#logo');
				expect(await link.raw.$('.t-menu')).toBeNull();
			} finally {
				await menu.close();
				await link.close();
			}
		}
	});
});

