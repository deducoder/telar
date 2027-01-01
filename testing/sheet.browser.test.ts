import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';
import { sheet } from './index.js';
import { still } from './still.js';

afterAll(closeHarness);

/** Where the sheet is drawn now, with what its clip hides. */
const drawn = (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.raw.locator('.t-sheet').last().evaluate((el) => {
		const { x, y, width, height } = el.getBoundingClientRect();
		return { x, y, width, height, clip: getComputedStyle(el).clipPath };
	});

describe('the sheet helper of @deducoder/telar/testing', () => {
	for (const width of [360, 1280]) {
		it(`comes back from opened() with the sheet where it stays, ${width} px wide`, async () => {
			const page = await openFixture('SheetMotionFixture', { width });
			const panel = sheet(page.raw, 'Title');
			await page.raw.click('#open');
			await panel.opened();
			const at = await drawn(page);
			await page.quiet();
			expect(await drawn(page)).toEqual(at);
			await page.close();
		});
	}

	it('waits for a sheet that grows, and for a section that comes into it', async () => {
		const page = await openFixture('SheetMotionFixture');
		const panel = sheet(page.raw, 'Title');
		await page.raw.click('#open');
		await panel.opened();
		for (const [button, title] of [
			['#grow', 'Title'],
			['#open-section', 'Section']
		]) {
			await page.raw.click(button);
			await sheet(page.raw, title).opened();
			const at = await drawn(page);
			await page.quiet();
			expect(await drawn(page), title).toEqual(at);
		}
		await page.close();
	});

	// The page is also kept busy at each frame, as a loaded machine does: it draws few frames, far apart
	it.each([0, 250])('waits for a sheet that starts to grow some frames after it was asked to (page busy %i ms)', { timeout: 60_000 }, async (busy) => {
		const page = await openFixture('SheetMotionFixture', { busy });
		// Six frames of a page that draws one every 250 ms do not fit in the 5 seconds a wait has by default
		const panel = sheet(page.raw, 'Title', { timeout: 30_000 });
		await page.raw.click('#open');
		await panel.opened();
		const before = await drawn(page);
		await page.raw.click('#grow-late');
		await panel.opened();
		const at = await drawn(page);
		expect(at.height, 'it grew before the helper came back').toBeGreaterThan(before.height);
		await page.quiet();
		expect(await drawn(page)).toEqual(at);
		await page.close();
	});

	it('closes it with the button of its head, and waits until it is gone', async () => {
		const page = await openFixture('SheetMotionFixture');
		const panel = sheet(page.raw);
		await page.raw.click('#open');
		await panel.opened();
		await panel.close();
		await panel.closed();
		expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
		await page.close();
	});

	it('ends the sheet that a Choice opens with the check of its head', async () => {
		const page = await openFixture('PageFormChoiceFixture');
		await page.raw.locator('.t-dl-row').click();
		const panel = sheet(page.raw, 'Categories');
		await panel.opened();
		await panel.root.getByLabel('Uno', { exact: true }).check();
		await panel.done();
		await panel.closed();
		expect(await page.raw.locator('.t-dl-row').innerText()).toContain('Uno, Dos');
		await page.close();
	});

	it('ends the sheet where an Upload crops its photo with the check of its head', async () => {
		const page = await openFixture('UploadCropFixture', { width: 390, height: 760 });
		await page.raw.setInputFiles('input[type="file"]', { name: 'foto.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="#f00"/></svg>') });
		const panel = sheet(page.raw, 'Encuadra la foto', { timeout: 2000 });
		await panel.opened();
		await panel.done();
		await panel.closed();
		expect(await page.attribute('#stage', 'data-selected')).toBe('foto.jpg|image/jpeg');
		await page.close();
	});

	it('closes and ends the section that shows, over a sheet whose head has its own buttons', async () => {
		const page = await openFixture('SheetNestedFixture', { width: 390, height: 760 });
		const list = sheet(page.raw, 'Categories', { timeout: 2000 });
		const item = sheet(page.raw, 'Item', { timeout: 2000 });
		await item.opened();
		for (const end of ['close', 'done'] as const) {
			await page.raw.locator('.t-dl-row').click();
			await list.opened();
			await list.root.getByLabel('Uno', { exact: true }).check();
			await list[end]();
			await item.opened();
			expect(await page.raw.locator('.t-dl-row').innerText(), end).toContain(end === 'done' ? 'Uno, Dos' : 'Dos');
		}
		expect(await page.raw.evaluate(() => (window as unknown as { __saved: number }).__saved), 'nothing was sent to the sheet under it').toBe(0);
		await item.done();
		expect(await page.raw.evaluate(() => (window as unknown as { __saved: number }).__saved)).toBe(1);
		await item.close();
		await item.closed();
		await page.close();
	});

	it('finds the one sheet of the page by the title it shows, also while a section is in it', async () => {
		const page = await openFixture('SheetMotionFixture');
		await page.raw.click('#open');
		await sheet(page.raw, 'Title').opened();
		await page.raw.click('#open-section');
		await sheet(page.raw, 'Section').opened();
		expect(await page.raw.locator('.t-sheet[role="dialog"]').count()).toBe(1);
		await sheet(page.raw).opened();
		await sheet(page.raw, 'Section').close();
		await sheet(page.raw, 'Section').closed();
		await sheet(page.raw, 'Title').opened();
		await sheet(page.raw, 'Title').close();
		await sheet(page.raw, 'Title').closed();
		await page.close();
	});

	it('does not take a piece that left the page for one at rest', async () => {
		const page = await openFixture('SheetFormFixture');
		await page.raw.evaluate(() => {
			const leaving = document.body.appendChild(document.createElement('div'));
			leaving.id = 'leaving';
			leaving.textContent = 'bye';
			leaving.animate({ opacity: [1, 0] }, { duration: 5000 });
			// It goes once the helper has looked at it
			const looked = leaving.getAnimations.bind(leaving);
			leaving.getAnimations = (options) => {
				requestAnimationFrame(() => leaving.remove());
				return looked(options);
			};
		});
		await expect(still(page.raw.locator('#leaving'), { timeout: 800, what: 'the piece' })).rejects.toThrow();
		await page.close();
	});

	it('comes back or fails on its own while the clock of the test is stopped', async () => {
		const page = await openFixture('SheetFormFixture');
		await sheet(page.raw, 'Title').opened();
		await page.raw.clock.install({ time: 0 });
		await page.raw.clock.pauseAt(1000);
		await sheet(page.raw, 'Title', { timeout: 2000 }).opened();
		await page.close();
	}, 15000);

	it('takes a timeout of 0 as no limit, as Playwright does', async () => {
		const page = await openFixture('SheetFormFixture');
		await sheet(page.raw, 'Title', { timeout: 0 }).opened();
		await page.close();
	});

	it('says what did not happen when a piece never comes to rest', async () => {
		const page = await openFixture('SheetFormFixture');
		await page.raw.locator('.t-sheet').evaluate((el) => el.animate({ opacity: [1, 0.9] }, { duration: 60000 }));
		await expect(sheet(page.raw, 'Title', { timeout: 600 }).opened()).rejects.toThrow('@deducoder/telar/testing: the sheet did not come to rest');
		await page.close();
	});

	it('says what did not happen when the time ends during a look, and keeps the error of Playwright when it never saw the piece', async () => {
		const page = await openFixture('SheetFormFixture');
		const moving = page.raw.locator('.t-sheet');
		await moving.evaluate((el) => el.animate({ opacity: [1, 0.9] }, { duration: 60000 }));
		const nothing = page.raw.locator('#nothing');
		// Its first looks are of the piece; the next one runs out of time as one does under load, with the error of Playwright itself
		const late = (seen: number) => {
			let looks = 0;
			return { evaluate: (...[run, arg, options]: Parameters<typeof moving.evaluate>) => (++looks > seen ? nothing.evaluate(run, arg, { timeout: 1 }) : moving.evaluate(run, arg, options)) } as unknown as typeof moving;
		};
		await expect(still(late(1), { timeout: 600, what: 'the piece' })).rejects.toThrow('@deducoder/telar/testing: the piece did not come to rest in 600 ms');
		await expect(still(late(0), { timeout: 600, what: 'the piece' })).rejects.toThrow('locator.evaluate: Timeout 1ms exceeded');
		await page.close();
	});

	it('waits for the frame after a slide, where a sheet settles, although it looks twice inside one frame of a slow machine', async () => {
		// A piece as a sheet is at the end of its slide: nothing runs, its box is the one of the last frame, and in the next frame it
		// settles 0.0012 higher. The machine is slow: the page draws a new frame every two looks
		let looks = 0;
		const frame = () => Math.floor(looks / 2);
		let seen = 0;
		const piece = {
			isConnected: true,
			ownerDocument: { timeline: { get currentTime() { return frame() * 100; } } },
			getAnimations: () => [],
			getBoundingClientRect: () => ((seen = frame() < 1 ? 24.0012 : 24), { x: 0, y: seen, width: 360, height: 736 })
		};
		const locator = { evaluate: async (run: (el: unknown) => unknown) => { const box = run(piece); looks++; return box; } } as unknown as Parameters<typeof still>[0];
		await still(locator, { timeout: 2000, what: 'the piece' });
		expect(seen).toBe(24);
	});
});
