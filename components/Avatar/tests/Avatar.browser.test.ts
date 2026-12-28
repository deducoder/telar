import { afterAll, describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import { closeHarness, currentEngine, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';
import { servePhotos } from '../../../tests/browser/photos';

afterAll(closeHarness);

const open = (given: object, options: OpenOptions = {}, held: Record<string, Promise<void>> = {}) =>
	openFixture('AvatarFixture', { ...options, props: { given: JSON.stringify(given) }, prepare: async (raw) => {
		await servePhotos(raw, held);
		await options.prepare?.(raw);
	} });
const change = (page: FixturePage, next: object) => page.raw.evaluate((next) => (window as unknown as { change: (next: object) => void }).change(next), next);
/** A photo that waits until `let_` is called. */
function hold() {
	let go = () => {};
	return { photo: new Promise<void>((done) => (go = done)), go: () => go() };
}
const seen = (page: FixturePage) => page.raw.locator('.t-avatar>img.is-in').waitFor();
/** How much is seen of the letters and of the photo. */
const opacities = (page: FixturePage) =>
	page.raw.locator('.t-avatar').evaluate((one) => {
		const of = (selector: string) => {
			const part = one.querySelector(selector);
			return part && Number(getComputedStyle(part).opacity);
		};
		return { letters: of(':scope>span'), photo: of(':scope>img') };
	});

/** The colors at some places of the avatar, each one as parts of its box, by their name. */
async function colors(page: FixturePage, places: [x: number, y: number][]): Promise<string[]> {
	await page.settled();
	const { left, top, width, height } = await page.rect('.t-avatar');
	const image = PNG.sync.read(await page.raw.screenshot());
	const scale = image.width / (await page.raw.evaluate(() => innerWidth));
	return places.map(([x, y]) => {
		const at = (Math.floor((top + height * y) * scale) * image.width + Math.floor((left + width * x) * scale)) * 4;
		const [red, green, blue] = image.data.subarray(at, at + 3);
		return red > 200 && green < 60 ? 'red' : green > 200 && red < 60 ? 'green' : blue > 200 && red < 60 ? 'blue' : 'none';
	});
}

describe('Avatar with a photo', () => {
	it.each(['wide', 'tall'])('fills its circle with the middle of one that is %s', async (photo) => {
		const page = await open({ src: `/photos/${photo}.svg` });
		try {
			await seen(page);
			expect(await colors(page, [[0.5, 0.5], [0.06, 0.5], [0.94, 0.5], [0.5, 0.06], [0.5, 0.94]])).toEqual(Array(5).fill('green'));
			// It is a circle: nothing of the photo is in its corners
			expect(await colors(page, [[0.06, 0.06], [0.94, 0.06], [0.06, 0.94], [0.94, 0.94]])).toEqual(Array(4).fill('none'));
		} finally {
			await page.close();
		}
	});

	it('shows the initials while it loads, and once it is there it takes their place', async () => {
		const wait = hold();
		const page = await open({}, {}, { clear: wait.photo });
		try {
			await change(page, { src: '/photos/clear.svg' });
			expect(await opacities(page)).toEqual({ letters: 1, photo: 0 });
			wait.go();
			await seen(page);
			await page.settled();
			expect(await opacities(page)).toEqual({ letters: 0, photo: 1 });
		} finally {
			await page.close();
		}
	});

	it('only fades in, in --motion-base, and shorter with less motion', async () => {
		for (const [reducedMotion, time] of [[false, '0.2s'], [true, '0.12s']] as const) {
			const page = await open({ src: '/photos/wide.svg' }, { reducedMotion });
			try {
				await seen(page);
				expect(await page.style('.t-avatar>img', ['transitionProperty', 'transitionDuration', 'transform'])).toEqual({ transitionProperty: 'opacity', transitionDuration: time, transform: 'none' });
			} finally {
				await page.close();
			}
		}
	});

	it('stays in the initials when it fails, and shows the good one that comes after', async () => {
		const page = await open({ src: '/photos/broken.svg' });
		try {
			await page.raw.locator('.t-avatar>img').waitFor({ state: 'detached' });
			expect(await opacities(page)).toEqual({ letters: 1, photo: null });
			await change(page, { src: '/photos/tall.svg' });
			await seen(page);
			expect(await colors(page, [[0.5, 0.5]])).toEqual(['green']);
			// And back: a good one, one that fails, and the same good one
			await change(page, { src: '/photos/broken.svg' });
			await page.raw.locator('.t-avatar>img').waitFor({ state: 'detached' });
			await change(page, { src: '/photos/tall.svg' });
			await seen(page);
		} finally {
			await page.close();
		}
	});

	it('tries again the photo that failed when another one was asked for in between', async () => {
		const wait = hold();
		const page = await open({ src: '/photos/broken.svg' }, {}, { wide: wait.photo });
		try {
			await page.raw.locator('.t-avatar>img').waitFor({ state: 'detached' });
			await change(page, { src: '/photos/wide.svg' });
			await page.raw.locator('.t-avatar>img').waitFor({ state: 'attached' });
			await page.raw.route('**/photos/broken.svg', (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>' }));
			await change(page, { src: '/photos/broken.svg' });
			await seen(page);
		} finally {
			wait.go();
			await page.close();
		}
	});

	it('tries again the photo that failed when it went away and comes back', async () => {
		const page = await open({ src: '/photos/broken.svg' });
		try {
			await page.raw.locator('.t-avatar>img').waitFor({ state: 'detached' });
			await change(page, { src: undefined });
			await page.raw.route('**/photos/broken.svg', (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>' }));
			await change(page, { src: '/photos/broken.svg' });
			await seen(page);
		} finally {
			await page.close();
		}
	});

	it('is not dragged by itself, nor is it what a finger holds', async () => {
		const page = await open({ src: '/photos/wide.svg' });
		try {
			await seen(page);
			await page.raw.evaluate(() => addEventListener('dragstart', () => (document.body.dataset.dragged = 'yes')));
			const { left, top } = await page.rect('.t-avatar');
			expect(await page.raw.evaluate(([x, y]) => document.elementFromPoint(x, y)!.matches('.t-avatar, .t-avatar>:not(img)'), [left + 24, top + 24])).toBe(true);
			await page.raw.mouse.move(left + 24, top + 24);
			await page.raw.mouse.down();
			await page.raw.mouse.move(left + 90, top + 90, { steps: 5 });
			await page.raw.mouse.up();
			expect(await page.raw.evaluate(() => document.body.dataset.dragged)).toBeUndefined();
		} finally {
			await page.close();
		}
	});

	it('follows a name and a photo that change, or that go', async () => {
		const page = await open({ src: '/photos/wide.svg' });
		try {
			await seen(page);
			await change(page, { name: 'Óscar Niño', src: undefined });
			expect(await page.raw.locator('.t-avatar').innerText()).toBe('ÓN');
			expect(await opacities(page)).toEqual({ letters: 1, photo: null });
			await change(page, { name: '55 1234 5678' });
			expect(await page.raw.locator('.t-avatar>svg').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('the size and the shape of Avatar', () => {
	it.each([
		['small', 32, '13px', '--radius-photo'],
		['default', 48, '16px', '--radius-photo'],
		['large', 120, '40px', '--radius-inner']
	])('are %s: %i, a circle, or a square with the corners of Telar', async (size, side, letter, corners) => {
		const page = await open({ size });
		try {
			const { width, height } = await page.rect('.t-avatar');
			expect([width, height]).toEqual([side, side]);
			expect(await page.style('.t-avatar', ['fontSize', 'borderRadius'])).toEqual({ fontSize: letter, borderRadius: await page.variable('.telar', '--radius-pill') });
			await change(page, { shape: 'square', src: '/photos/wide.svg' });
			expect((await page.style('.t-avatar', ['borderRadius'])).borderRadius).toBe(await page.variable('.telar', corners));
			// Its photo too: near a corner there is photo, and in the corner there is none
			await seen(page);
			expect(await colors(page, [[0.5, 0.01], [0.005, 0.005]])).toEqual(['green', 'none']);
		} finally {
			await page.close();
		}
	});

	it('are 48 and a circle when nobody says', async () => {
		const page = await open({});
		try {
			expect([(await page.rect('.t-avatar')).width, await page.attribute('.t-avatar', 'class')]).toEqual([48, 't-avatar']);
		} finally {
			await page.close();
		}
	});
});

describe('what a screen reader hears of Avatar', () => {
	const heard = async (given: object) => {
		const page = await open(given);
		try {
			if ('src' in given) await seen(page);
			return (await page.raw.locator('.telar').ariaSnapshot()).trim();
		} finally {
			await page.close();
		}
	};

	it('is the name, once, with its photo, with its initials and with the icon', async () => {
		for (const given of [{ name: 'Ana Ruiz', src: '/photos/wide.svg' }, { name: 'Ana Ruiz' }]) expect(await heard(given)).toBe('- img "Ana Ruiz"');
		expect(await heard({ name: '55 1234 5678' })).toBe('- img "55 1234 5678"');
	});

	it('is nothing when its name is written next to it, or when it has none', async () => {
		for (const given of [{ decorative: true }, { decorative: true, src: '/photos/wide.svg' }, { decorative: true, name: '55 1234 5678' }, { name: ' ' }]) expect(await heard(given), JSON.stringify(given)).toBe('');
	});
});

describe('Avatar over what is behind it', () => {
	/** The contrast of two colors as they are painted, each one over the ones before it. */
	const contrast = (page: FixturePage, back: string) =>
		page.raw.locator('.t-avatar').evaluate((one, back) => {
			const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
			const { color, backgroundColor } = getComputedStyle(one);
			const painted = (colors: string[]) => {
				for (const color of colors) {
					canvas.fillStyle = color;
					canvas.fillRect(0, 0, 1, 1);
				}
				const [red, green, blue] = [...canvas.getImageData(0, 0, 1, 1).data].map((part) => (part / 255 <= 0.04045 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4));
				return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
			};
			const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
			const probe = document.createElement('i');
			probe.style.color = `var(${back})`;
			one.parentElement!.append(probe);
			const behind = getComputedStyle(probe).color;
			const circle = painted([behind, backgroundColor]);
			return { letters: ratio(painted([behind, backgroundColor, color]), circle), circle: ratio(circle, painted([behind])) };
		}, back);

	it.each(['light', 'dark'] as const)('reads its letters at 4.5:1 or more, and its circle is told apart, on the page and on a card in %s', async (theme) => {
		const page = await open({}, { theme });
		try {
			for (const back of ['--surface', '--surface-alt', '--surface-raised']) {
				const { letters, circle } = await contrast(page, back);
				expect(letters, back).toBeGreaterThanOrEqual(4.5);
				expect(circle, back).toBeGreaterThan(1.1);
			}
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit').each(['light', 'dark'] as const)('reads its letters with forced colors in %s inside a piece that is chosen', async (theme) => {
		const page = await openFixture('AvatarPlacesFixture', { theme, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active', colorScheme: theme }) });
		try {
			const [chosen, not] = await page.raw.evaluate(() =>
				['chosen segment', 'segment'].map((name) => {
					const { color, backgroundColor } = getComputedStyle(document.querySelector(`[data-fill="${name}"] .t-avatar`)!);
					return { color, backgroundColor };
				})
			);
			expect(chosen).toEqual(not);
			expect(chosen.color).not.toBe(chosen.backgroundColor);
			expect(chosen.backgroundColor).toMatch(/^rgb\(/);
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit').each(['light', 'dark'] as const)('has an outline with forced colors in %s, with its photo too', async (theme) => {
		for (const given of [{}, { src: '/photos/tall.svg' }, { shape: 'square' }, { name: '55 1234 5678' }]) {
			const page = await open(given, { theme, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active', colorScheme: theme }) });
			try {
				if ('src' in given) await seen(page);
				// The photo is over its circle, so it has the outline too
				for (const part of 'src' in given ? ['.t-avatar', '.t-avatar>img'] : ['.t-avatar']) expect(await page.style(part, ['outlineStyle', 'outlineWidth', 'outlineOffset'])).toEqual({ outlineStyle: 'solid', outlineWidth: '1px', outlineOffset: '-1px' });
			} finally {
				await page.close();
			}
		}
	});
});
