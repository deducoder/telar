import { afterAll, describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';
import { servePhotos } from '../../../tests/browser/photos';

afterAll(closeHarness);

const open = (given: object, options: OpenOptions = {}) => openFixture('AvatarGroupFixture', { ...options, props: { ...options.props, given: JSON.stringify(given) }, prepare: servePhotos });
const change = (page: FixturePage, next: object) => page.raw.evaluate((next) => (window as unknown as { change: (next: object) => void }).change(next), next);
const lefts = (page: FixturePage) => page.raw.locator('#alone .t-avatar').evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, width, height }, _, [first]) => [left - first.left, width, height]));

describe('AvatarGroup, as it is drawn', () => {
	it.each([
		['default', 48, 40],
		['small', 32, 28]
	])('puts each circle over the one before it, all of one size: %s', async (size, side, step) => {
		const page = await open({ size });
		try {
			expect(await lefts(page)).toEqual([0, 1, 2, 3].map((at) => [at * step, side, side]));
		} finally {
			await page.close();
		}
	});

	it.each([
		['default', 48, 40],
		['small', 32, 28]
	])('leaves 2 of what is behind it between two circles, whatever it is: %s', async (size, side, step) => {
		for (const [back, wanted] of [['rgb(255,0,255)', [255, 0, 255]], ['rgb(0,160,0)', [0, 160, 0]]] as const) {
			const page = await open({ size, people: Array.from({ length: 3 }, () => ({ name: 'Ana Ruiz', src: '/photos/tall.svg' })) }, { props: { back } });
			try {
				await page.raw.locator('#alone img.is-in').nth(2).waitFor();
				await page.settled();
				const { left, top } = await page.rect('#alone .t-avatar');
				const image = PNG.sync.read(await page.raw.screenshot());
				const scale = image.width / (await page.raw.evaluate(() => innerWidth));
				const color = (x: number) => {
					const at = (Math.floor((top + side / 2) * scale) * image.width + Math.floor((left + x) * scale)) * 4;
					return [...image.data.subarray(at, at + 3)];
				};
				// The second circle starts at `step`: 1 before it is the gap, and 4 before it the first photo
				expect(color(step - 1), back).toEqual(wanted);
				expect(color(step - 4), back).toEqual([0, 255, 0]);
				expect(color(step + 2), back).toEqual([0, 255, 0]);
			} finally {
				await page.close();
			}
		}
	});

	it('keeps its size at the end of a row, which gives the rest to the name and stays as tall as it was', async () => {
		for (const [size, wide, short] of [['default', 168, 72], ['small', 116, 52]] as const) {
			const page = await open({ size });
			try {
				for (const row of ['row', 'line']) {
					const [box, group, name] = [await page.rect(`#${row}`), await page.rect(`#${row} .t-avatars`), await page.rect(`#${row}>span`)];
					expect([group.width, box.right - group.right, group.left - name.right], `${size} ${row}`).toEqual([wide, 16, 12]);
				}
				expect((await page.rect('#line')).height).toBe(short);
			} finally {
				await page.close();
			}
		}
	});

	it('follows a list and a number that change', async () => {
		const page = await open({});
		try {
			const said = () => page.raw.locator('#alone .t-avatar').allInnerTexts();
			await change(page, { max: 1 });
			expect(await said()).toEqual(['AR', '+4']);
			await change(page, { people: [], label: 'Nadie todavía' });
			expect(await said()).toEqual([]);
			await change(page, { people: [{ name: 'Eva Paz' }, { name: 'Luis Mora' }], max: 3, label: 'Participan 2 personas' });
			expect(await said()).toEqual(['EP', 'LM']);
		} finally {
			await page.close();
		}
	});

	it('is its label for a screen reader, once, with no letters and no count', async () => {
		const page = await open({ people: ['Ana Ruiz', 'Luis Mora', 'Eva Paz', 'Óscar Niño'].map((name) => ({ name, src: '/photos/wide.svg' })) });
		try {
			expect((await page.raw.locator('#alone').ariaSnapshot()).trim()).toBe('- img "Participan 5 personas"');
		} finally {
			await page.close();
		}
	});
});
