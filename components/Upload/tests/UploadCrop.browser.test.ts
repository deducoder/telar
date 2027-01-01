import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const svg =
	'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="200" height="100" fill="#ff0000"/><rect x="200" width="200" height="100" fill="#00ff00"/><rect y="100" width="200" height="100" fill="#0000ff"/><rect x="200" y="100" width="200" height="100" fill="#ffff00"/></svg>';
const photo = { name: 'foto.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg) };

async function open(props: Record<string, string> = {}, options: { touch?: boolean } = {}) {
	return openFixture('UploadCropFixture', { props, width: 390, height: 760, ...options });
}

/** Chooses the photo and waits for the sheet with the image drawn in its frame. */
async function choose(page: FixturePage) {
	await page.raw.setInputFiles('input[type="file"]', photo);
	await page.raw.waitForSelector('.t-sheet .t-crop-img');
	await page.raw.waitForFunction(() => !document.querySelector('.t-sheet button[aria-label="Alejar"]')!.hasAttribute('disabled') || (document.querySelector('.t-crop-img') as HTMLImageElement).naturalWidth > 0);
	await page.raw.waitForFunction(atRest);
	await still(page.raw, '.t-crop-view', 300);
}

/** Waits until the image has no transition running and stays in the same box: a zoom with the buttons and the clamp after a drag ease it. */
async function settled(page: FixturePage) {
	await page.raw.waitForFunction(atRest);
	await still(page.raw, '.t-crop-img', 200);
}

const selected = (page: FixturePage) => page.attribute('#stage', 'data-selected');
const sheets = (page: FixturePage) => page.raw.locator('.t-sheet').count();

/** The size of an image file or of the image the box shows. */
const sizeOfField = (page: FixturePage) =>
	page.raw.evaluate(async () => {
		const file = (document.querySelector('input[type="file"]') as HTMLInputElement).files?.[0];
		if (!file) return null;
		const bitmap = await createImageBitmap(file);
		return { name: file.name, width: bitmap.width, height: bitmap.height };
	});

async function closed(page: FixturePage) {
	await page.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
}

describe('a round Upload with crop', () => {
	it('opens a sheet with the image in its frame when one is chosen, and does not give the file yet', async () => {
		const page = await open();
		try {
			await choose(page);
			expect(await page.raw.textContent('.t-sheet-head h4')).toBe('Encuadra la foto');
			expect(await page.raw.locator('.t-sheet .t-crop-view[aria-label="Mueve la foto"]').count()).toBe(1);
			expect(await page.raw.locator('.t-sheet-head button[aria-label="Usar foto"]').count()).toBe(1);
			expect(await page.raw.locator('.t-sheet-head button[aria-label="Cerrar"]').count()).toBe(1);
			expect(await page.raw.locator('.t-sheet button[aria-label="Acercar"], .t-sheet button[aria-label="Alejar"]').count()).toBe(2);
			const [img, ring] = [await page.rect('.t-crop-img'), await page.rect('.t-crop-ring')];
			expect(Math.round(img.height)).toBe(Math.round(ring.height));
			expect(Math.round(img.left + img.width / 2)).toBe(Math.round(ring.left + ring.width / 2));
			expect(await selected(page)).toBe('');
		} finally {
			await page.close();
		}
	});

	it('gives a square file with what was inside the circle when the person confirms, and the box shows it', async () => {
		const page = await open();
		try {
			await choose(page);
			await page.raw.click('.t-sheet-head button[aria-label="Usar foto"]');
			await closed(page);
			expect(await selected(page)).toBe('foto.jpg|image/jpeg');
			await page.raw.waitForFunction(() => (document.querySelector('.t-upload .img') as HTMLImageElement | null)?.naturalWidth);
			expect(await page.raw.evaluate(() => { const img = document.querySelector('.t-upload .img') as HTMLImageElement; return [img.naturalWidth, img.naturalHeight]; })).toEqual([200, 200]);
		} finally {
			await page.close();
		}
	});

	it('keeps what it had and gives no file when the sheet is closed without confirming', async () => {
		const page = await open({ photo: '1', form: '1' });
		try {
			const before = await page.attribute('.t-upload .img', 'src');
			await choose(page);
			await page.raw.click('.t-sheet-head button[aria-label="Cerrar"]');
			await closed(page);
			expect(await selected(page)).toBe('');
			expect(await page.attribute('.t-upload .img', 'src')).toBe(before);
			expect(await sizeOfField(page)).toBeNull();
		} finally {
			await page.close();
		}
	});

	it('in a form sends the framed photo in its field, and confirming does not submit the form of the page', async () => {
		const page = await open({ form: '1' });
		try {
			await choose(page);
			expect(await page.raw.locator('#outer .t-sheet').count()).toBe(1);
			await page.raw.click('.t-sheet-head button[aria-label="Usar foto"]');
			await closed(page);
			expect(await sizeOfField(page)).toEqual({ name: 'foto.jpg', width: 200, height: 200 });
			expect(await selected(page)).toBe('foto.jpg|image/jpeg');
			expect(await page.attribute('#stage', 'data-submits')).toBe('0');
			// It was already there when the product heard it, which can send the form then
			expect(await page.attribute('#stage', 'data-carried')).toBe('foto.jpg');
		} finally {
			await page.close();
		}
	});

	it('without crop gives the file as it was chosen, with no sheet; and crop does nothing in a box that is not round', async () => {
		for (const props of [{ plain: '1' }, { square: '1' }]) {
			const page = await open(props);
			try {
				await page.raw.setInputFiles('input[type="file"]', photo);
				await page.raw.waitForFunction(() => document.querySelector('#stage')!.getAttribute('data-selected') !== '');
				expect(await selected(page)).toBe('foto.svg|image/svg+xml');
				expect(await sheets(page)).toBe(0);
			} finally {
				await page.close();
			}
		}
	});

	it('lets a finger drag the image down inside the sheet without dragging the sheet', async () => {
		const page = await open({}, { touch: true });
		try {
			await choose(page);
			await page.raw.click('.t-sheet button[aria-label="Acercar"]');
			await settled(page);
			const sheet = await page.rect('.t-sheet');
			const before = await page.rect('.t-crop-img');
			const view = await page.rect('.t-crop-view');
			const from = { x: view.left + view.width / 2, y: view.top + view.height / 2 };
			const finger = await page.finger();
			await finger.down(from);
			for (let step = 1; step <= 6; step++) await finger.move({ x: from.x, y: from.y + step * 10 });
			// With the finger still down the sheet has not followed it
			expect(Math.round((await page.rect('.t-sheet')).top)).toBe(Math.round(sheet.top));
			await finger.up();
			await settled(page);
			expect(await sheets(page)).toBe(1);
			expect(Math.round((await page.rect('.t-sheet')).top)).toBe(Math.round(sheet.top));
			expect(Math.round((await page.rect('.t-crop-img')).top - before.top)).toBe(60);
		} finally {
			await page.close();
		}
	});

	it('lets a mouse drag the image down inside the sheet on a narrow window without dragging the sheet', async () => {
		const page = await open();
		try {
			await choose(page);
			await page.raw.click('.t-sheet button[aria-label="Acercar"]');
			await settled(page);
			const sheet = await page.rect('.t-sheet');
			const before = await page.rect('.t-crop-img');
			const view = await page.rect('.t-crop-view');
			const from = { x: view.left + view.width / 2, y: view.top + view.height / 2 };
			await page.raw.mouse.move(from.x, from.y);
			await page.raw.mouse.down();
			for (let step = 1; step <= 6; step++) await page.raw.mouse.move(from.x, from.y + step * 10);
			expect(Math.round((await page.rect('.t-sheet')).top)).toBe(Math.round(sheet.top));
			await page.raw.mouse.up();
			await settled(page);
			expect(await sheets(page)).toBe(1);
			expect(Math.round((await page.rect('.t-crop-img')).top - before.top)).toBe(60);
		} finally {
			await page.close();
		}
	});

	it('opens as a whole sheet on a phone, so the frame and its buttons fit on a short screen', async () => {
		const page = await openFixture('UploadCropFixture', { width: 375, height: 548 });
		try {
			await choose(page);
			expect(Math.round((await page.rect('.t-sheet')).top)).toBe(24);
			const [view, zoom] = [await page.rect('.t-crop-view'), await page.rect('.t-crop-zoom')];
			expect(view.top).toBeGreaterThan(24);
			expect(zoom.bottom).toBeLessThanOrEqual(548);
		} finally {
			await page.close();
		}
	});

	it('gives the file once when the check is tapped twice, and the sheet waits while the file is made', async () => {
		const page = await open();
		try {
			await choose(page);
			await page.raw.evaluate(() => {
				const win = window as unknown as { __making: number };
				win.__making = 0;
				const make = HTMLCanvasElement.prototype.toBlob;
				HTMLCanvasElement.prototype.toBlob = function (done, ...rest) {
					win.__making++;
					make.call(this, (blob) => (win.__making--, done(blob)), ...rest);
				};
				const check = document.querySelector('.t-sheet-head button[aria-label="Usar foto"]') as HTMLButtonElement;
				check.click();
				check.click();
			});
			await closed(page);
			// The browser makes each file at its own pace: a second one would come after the sheet has gone
			await page.raw.waitForFunction(() => (window as unknown as { __making: number }).__making === 0);
			await page.quiet();
			expect(await selected(page)).toBe('foto.jpg|image/jpeg');
		} finally {
			await page.close();
		}
	});

	/** Holds the file while it is made, until `free()`. */
	async function held(page: FixturePage) {
		await page.raw.evaluate(() => {
			const make = HTMLCanvasElement.prototype.toBlob;
			HTMLCanvasElement.prototype.toBlob = function (done, ...rest) {
				make.call(this, (blob) => ((window as unknown as { __free: () => void }).__free = () => done(blob)), ...rest);
			};
		});
		return () => page.raw.waitForFunction(() => (window as unknown as { __free?: () => void }).__free).then(() => page.raw.evaluate(() => (window as unknown as { __free: () => void }).__free()));
	}

	it('shows the busy indicator in place of the check only after 300 ms, and keeps its focus while the file is made', async () => {
		const page = await open();
		try {
			await choose(page);
			const free = await held(page);
			const took = await page.raw.evaluate(async () => {
				const check = document.querySelector('.t-sheet-head button[aria-label="Usar foto"]') as HTMLButtonElement;
				check.focus();
				const from = performance.now();
				check.click();
				await new Promise<void>((resolve) => new MutationObserver(() => check.querySelector('.t-spin') && resolve()).observe(check, { childList: true, subtree: true, attributes: true }));
				return performance.now() - from;
			});
			expect(took).toBeGreaterThanOrEqual(295);
			const check = page.raw.locator('.t-sheet-head button[aria-label="Usar foto"]');
			expect(await check.evaluate((one) => [one.getAttribute('aria-busy'), one.getAttribute('aria-disabled'), one.hasAttribute('disabled'), one.classList.contains('is-busy'), one.querySelectorAll('svg').length, one === document.activeElement])).toEqual(['true', 'true', false, true, 0, true]);
			await free();
			await closed(page);
			expect(await selected(page)).toBe('foto.jpg|image/jpeg');
		} finally {
			await page.close();
		}
	});

	it('never draws the indicator when the file is ready before 300 ms', async () => {
		const page = await open();
		try {
			await choose(page);
			await page.raw.evaluate(() => {
				const check = document.querySelector('.t-sheet-head button[aria-label="Usar foto"]') as HTMLButtonElement;
				new MutationObserver(() => check.matches('.is-busy, [aria-busy]') && (document.body.dataset.waited = '1')).observe(check, { childList: true, subtree: true, attributes: true });
				HTMLCanvasElement.prototype.toBlob = function (done) {
					done(new Blob(['x'], { type: 'image/jpeg' }));
				};
				check.click();
			});
			await closed(page);
			expect(await page.attribute('body', 'data-waited')).toBeNull();
			expect(await selected(page)).toBe('foto.jpg|image/jpeg');
		} finally {
			await page.close();
		}
	});

	it('closes the sheet and says that the file is not accepted when the browser cannot draw it', async () => {
		const page = await open({ photo: '1', form: '1' });
		try {
			const before = await page.attribute('.t-upload .img', 'src');
			await page.raw.setInputFiles('input[type="file"]', { name: 'rota.png', mimeType: 'image/png', buffer: Buffer.from('this is not an image') });
			await page.raw.waitForSelector('.t-help--error');
			await closed(page);
			expect(await page.raw.textContent('.t-help--error')).toContain('No se acepta');
			expect(await selected(page)).toBe('');
			expect(await page.attribute('.t-upload .img', 'src')).toBe(before);
			expect(await sizeOfField(page)).toBeNull();
		} finally {
			await page.close();
		}
	});

	it('does not give a framed file that weighs more than the product takes: it says that it is not accepted', async () => {
		const page = await open({ max: '600' });
		try {
			await choose(page);
			await page.raw.click('.t-sheet-head button[aria-label="Usar foto"]');
			await closed(page);
			expect(await page.raw.textContent('.t-help--error')).toContain('No se acepta');
			expect(await selected(page)).toBe('');
		} finally {
			await page.close();
		}
	});

	it('inside a sheet shows the whole focus outline of the frame, which the body of the sheet does not cut at the top', async () => {
		const page = await open({ inside: '1' });
		try {
			await page.raw.waitForSelector('#profile .t-upload');
			await page.raw.waitForFunction(atRest);
			await page.raw.setInputFiles('input[type="file"]', photo);
			await page.raw.waitForSelector('.t-crop-img');
			await page.raw.waitForFunction(atRest);
			await page.quiet();
			await page.raw.focus('.t-crop-view');
			const view = await page.rect('.t-crop-view');
			const body = await page.raw.evaluate(() => document.querySelector('.t-crop-view')!.closest('.body')!.getBoundingClientRect().top);
			const head = await page.raw.evaluate(() => document.querySelector('.t-crop-view')!.closest('.t-sheet')!.querySelector('.t-sheet-head')!.getBoundingClientRect().bottom);
			expect(view.top - 3.5 - body).toBeGreaterThanOrEqual(0);
			expect(view.top - head).toBeCloseTo(16, 0);
		} finally {
			await page.close();
		}
	});

	it('inside a sheet opens as one more screen of it: that sheet stays open, with what was typed, and the photo comes back to it', async () => {
		const page = await open({ inside: '1' });
		try {
			await page.raw.waitForSelector('#profile .t-upload');
			await page.raw.waitForFunction(atRest);
			await page.raw.setInputFiles('input[type="file"]', photo);
			await page.raw.waitForSelector('.t-crop-img');
			await page.raw.waitForFunction(atRest);
			await page.quiet();
			expect(await page.raw.locator('.t-sheet-head h4').first().textContent()).toBe('Encuadra la foto');
			expect(await page.raw.locator('.t-sheet-head button[aria-label="Regresar"]').count()).toBe(1);
			expect(await page.raw.locator('.t-dialog').count()).toBe(0);
			await page.raw.click('.t-sheet-head button[aria-label="Usar foto"]');
			await page.raw.waitForFunction(() => document.querySelector('#stage')!.getAttribute('data-selected') !== '');
			await page.raw.waitForFunction(() => !document.querySelector('.t-crop-img'));
			await page.raw.waitForFunction(atRest);
			expect(await selected(page)).toBe('foto.jpg|image/jpeg');
			expect(await page.raw.locator('.t-sheet-head h4').first().textContent()).toBe('Editar perfil');
			expect(await page.raw.locator('#profile .t-upload .img').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	for (const [how, end, button] of [['opened from a row', 'confirms', 'Usar foto'], ['opened from a row', 'closes', 'Regresar'], ['open with the sheet as the page loads', 'confirms', 'Usar foto'], ['open with the sheet as the page loads', 'closes', 'Regresar']] as const) {
		it(`in a section ${how} over a sheet opens its frame in the frame of the sheet, across the screen, and comes back to the section when the person ${end} (TELAR-464)`, async () => {
			const page = await openFixture('UploadCropFixture', { props: { deep: how === 'opened from a row' ? 'row' : 'load' }, width: 390, height: 844, touch: true });
			const errors: string[] = [];
			// What the code throws; WebKit also reports a resize observer that waits for the next frame, which is a notice of the browser
			page.raw.on('pageerror', (error) => error.message.startsWith('ResizeObserver loop') || errors.push(error.message));
			try {
				await page.raw.waitForFunction(atRest);
				if (how === 'opened from a row') await page.raw.click('#open-profile');
				await page.raw.waitForSelector('#profile .t-upload');
				await page.raw.waitForFunction(atRest);
				await page.raw.setInputFiles('input[type="file"]', photo);
				await page.raw.waitForSelector('.t-crop-img');
				await page.raw.waitForFunction(atRest);
				await page.quiet();
				const seen = await page.raw.evaluate(() => {
					const view = document.querySelector('.t-crop-view')!.getBoundingClientRect();
					const check = document.querySelector('.t-sheet-head button[aria-label="Usar foto"]')!.getBoundingClientRect();
					const sheet = document.querySelector('.t-crop-view')!.closest('.t-sheet')!.getBoundingClientRect();
					return { view: [view.left >= 0, view.right <= innerWidth], check: [check.left >= 0, check.right <= innerWidth], sheet: [Math.round(sheet.left), Math.round(sheet.width)] };
				});
				expect(seen).toEqual({ view: [true, true], check: [true, true], sheet: [0, 390] });
				// The head of the screen on top: the sheet under it keeps its own when the section drew a layer of its own
				expect(await page.raw.locator('.t-sheet-head h4').last().textContent()).toBe('Encuadra la foto');
				await page.raw.locator(`.t-sheet-head button[aria-label="${button}"]`).last().click();
				await page.raw.waitForFunction(() => !document.querySelector('.t-crop-img'));
				await page.raw.waitForFunction(atRest);
				await page.quiet();
				expect(await page.raw.locator('.t-sheet-head h4').last().textContent()).toBe('Perfil');
				expect(await selected(page)).toBe(end === 'confirms' ? 'foto.jpg|image/jpeg' : '');
				expect(await page.raw.locator('#profile .t-upload .img').count()).toBe(end === 'confirms' ? 1 : 0);
				expect(errors, errors.join('\n')).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}

	it('does not let a second finger outside the frame hand the drag of the image to the sheet', async () => {
		const page = await open({}, { touch: true });
		try {
			await choose(page);
			const top = Math.round((await page.rect('.t-sheet')).top);
			const moved = await page.raw.evaluate(async () => {
				const view = document.querySelector('.t-crop-view')!;
				const zoom = document.querySelector('.t-crop-zoom')!;
				const box = view.getBoundingClientRect();
				const finger = (target: Element, identifier: number, y: number) => ({ identifier, target, clientX: box.left + 100, clientY: y });
				const fire = (target: Element, type: string, touches: object[]) => {
					const event = new Event(type, { bubbles: true, cancelable: true, composed: true });
					for (const name of ['touches', 'targetTouches', 'changedTouches']) Object.defineProperty(event, name, { value: touches });
					target.dispatchEvent(event);
				};
				const first = (y: number) => finger(view, 1, y);
				const second = finger(zoom, 2, box.bottom + 20);
				fire(view, 'touchstart', [first(box.top + 100)]);
				fire(zoom, 'touchstart', [first(box.top + 100), second]);
				for (let step = 1; step <= 8; step++) fire(view, 'touchmove', [first(box.top + 100 + step * 15), second]);
				// The sheet follows a finger in the next frame
				await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
				return document.querySelector('.t-sheet')!.getBoundingClientRect().top;
			});
			expect(Math.round(moved)).toBe(top);
		} finally {
			await page.close();
		}
	});
});

describe('where the crop of a round Upload opens', () => {
	/** Chooses the photo in a window of that width and waits for its image in the frame. */
	const frame = async (width: number, props: Record<string, string> = {}, height = 800) => {
		const page = await openFixture('UploadCropFixture', { props, width, height });
		if (props.inside) await page.raw.waitForSelector('#profile .t-upload');
		await page.raw.setInputFiles('input[type="file"]', photo);
		await page.raw.waitForFunction(() => (document.querySelector('.t-crop-img') as HTMLImageElement | null)?.naturalWidth);
		await page.raw.waitForFunction(atRest);
		return page;
	};
	const drawn = (page: FixturePage) => page.raw.evaluate(() => ['.t-sheet', '.t-dialog'].map((one) => document.querySelectorAll(one).length));
	const gone = (page: FixturePage) => page.raw.waitForSelector('.t-dialog', { state: 'detached' });

	it.each([[390, [1, 0]], [599, [1, 0]], [600, [0, 1]]])('at %s draws %j sheets and dialogs', async (width, expected) => {
		const page = await frame(width);
		try {
			expect(await drawn(page)).toEqual(expected);
		} finally {
			await page.close();
		}
	});

	it('is a dialog with its title and the close over the frame and one button under it, that gives the file once', async () => {
		const page = await frame(1280, { form: '1' });
		try {
			expect(await drawn(page)).toEqual([0, 1]);
			expect(await page.raw.locator('.t-dialog button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim()))).toEqual(['Cerrar', 'Alejar', 'Acercar', 'Usar foto']);
			expect(await page.raw.textContent('.t-dialog-head h4')).toBe('Encuadra la foto');
			await page.raw.evaluate(() => {
				const done = document.querySelector('.t-dialog-foot button') as HTMLButtonElement;
				done.click();
				done.click();
			});
			await gone(page);
			expect([await selected(page), await sizeOfField(page), await page.attribute('#stage', 'data-submits')]).toEqual(['foto.jpg|image/jpeg', { name: 'foto.jpg', width: 200, height: 200 }, '0']);
		} finally {
			await page.close();
		}
	});

	it.each(['the close', 'Escape', 'the veil'])('keeps what it had when the dialog is closed with %s, and can be opened again', async (how) => {
		const page = await frame(800, { photo: '1', form: '1' });
		try {
			expect(await drawn(page)).toEqual([0, 1]);
			if (how === 'the close') await page.raw.click('.t-dialog-head button');
			else if (how === 'Escape') await page.raw.keyboard.press('Escape');
			else await page.raw.mouse.click(5, 5);
			await gone(page);
			expect([await selected(page), await sizeOfField(page)]).toEqual(['', null]);
			await page.raw.setInputFiles('input[type="file"]', photo);
			await page.raw.waitForSelector('.t-dialog .t-crop-img');
		} finally {
			await page.close();
		}
	});

	it('closes the dialog and says that the file is not accepted when the browser cannot draw it', async () => {
		const page = await openFixture('UploadCropFixture', { width: 1280, height: 800 });
		try {
			await page.raw.setInputFiles('input[type="file"]', { name: 'rota.png', mimeType: 'image/png', buffer: Buffer.from('this is not an image') });
			await page.raw.waitForSelector('.t-help--error');
			await expect.poll(() => drawn(page)).toEqual([0, 0]);
			expect(await selected(page)).toBe('');
		} finally {
			await page.close();
		}
	});

	it('stays in the sheet it opened in when the phone is turned, with the photo as it was framed', async () => {
		const page = await frame(390);
		try {
			await page.raw.click('button[aria-label="Acercar"]');
			await settled(page);
			await page.raw.setViewportSize({ width: 800, height: 390 });
			await page.raw.waitForFunction(atRest);
			expect(await drawn(page)).toEqual([1, 0]);
			expect(await page.raw.locator('button[aria-label="Alejar"]').isEnabled()).toBe(true);
		} finally {
			await page.close();
		}
	});
});
