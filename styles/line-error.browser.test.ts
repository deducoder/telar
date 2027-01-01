import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
type Frame = { line: number; opacity: number; down: number };

const height = async (page: Page, selector: string) => (await page.rect(selector)).height;

/** Opens or closes the error of a line and reads it through the transitions it starts, 16 ms of their time at once, so a slow machine reads the same. */
const frames = (page: Page, line: string) =>
	page.raw.evaluate(async (line) => {
		const row = document.querySelector(line)!;
		const error = row.querySelector('.t-line-error')!;
		const text = error.firstElementChild!;
		const read = () => {
			const { opacity, translate, visibility } = getComputedStyle(text);
			return { line: row.getBoundingClientRect().height, opacity: visibility === 'hidden' ? 0 : Number(opacity), down: parseFloat(translate.split(' ')[1]) || 0 };
		};
		error.classList.toggle('is-on');
		// Before any frame: on a slow page the next one may come with everything over
		const moving = document.querySelector('.telar')!.getAnimations({ subtree: true });
		moving.forEach((one) => one.pause());
		const end = Math.max(0, ...moving.map((one) => Number(one.effect!.getComputedTiming().endTime)));
		const seen: Frame[] = [];
		for (let at = 0; at < end; at += 16) {
			moving.forEach((one) => (one.currentTime = at));
			seen.push(read());
		}
		moving.forEach((one) => one.finish());
		await new Promise((resolve) => requestAnimationFrame(resolve));
		return [...seen, read()];
	}, line) as Promise<Frame[]>;

for (const theme of behaviorThemes) {
	describe(`the error of a line (${theme})`, () => {
		it('goes 2 under its description, in the tone of an error, with its symbol of 16', async () => {
			const page = await openFixture('LineErrorFixture', { theme });
			try {
				const [detail, text, symbol] = [await page.rect('#open small'), await page.rect('#open-error > span > span'), await page.rect('#open-error .t-ico')];
				expect([text.top - detail.bottom, text.height, symbol.width, symbol.height, symbol.left - detail.left, text.left - symbol.right]).toEqual([2, 18, 16, 16, 0, 6]);
				const danger = await page.raw.evaluate(() => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.color = 'var(--danger)';
					return getComputedStyle(probe).color;
				});
				expect(await page.style('#open-error > span', ['color', 'fontSize', 'visibility'])).toEqual({ color: danger, fontSize: '13px', visibility: 'visible' });
			} finally {
				await page.close();
			}
		});
	});
}

describe('the error of a line that comes and goes', () => {
	it('measures nothing and is not heard while there is none', async () => {
		const page = await openFixture('LineErrorFixture');
		try {
			expect([await height(page, '#closed-error'), await height(page, '#closed') - (await height(page, '#plain'))]).toEqual([0, 0]);
			expect((await page.style('#closed-error > span', ['visibility'])).visibility).toBe('hidden');
		} finally {
			await page.close();
		}
	});

	it('stretches its line from where it was and then comes down 4 while it appears', async () => {
		const page = await openFixture('LineErrorFixture');
		try {
			const before = await height(page, '#closed');
			const seen = await frames(page, '#closed');
			expect(seen[0]).toEqual({ line: before, opacity: 0, down: -4 });
			expect(seen.at(-1)).toEqual({ line: before + 20, opacity: 1, down: 0 });
			expect(seen.some((one) => one.line > before && one.opacity === 0)).toBe(true);
			expect(seen.some((one) => one.line > before + 4 && one.line < before + 16)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('goes first, and then its line closes from the height it had', async () => {
		const page = await openFixture('LineErrorFixture');
		try {
			const before = await height(page, '#open');
			const seen = await frames(page, '#open');
			expect(seen[0].line).toBe(before);
			expect(seen.some((one) => one.opacity > 0 && one.opacity < 1)).toBe(true);
			for (const one of seen) if (one.opacity > 0) expect(one.line).toBeCloseTo(before, 0);
			expect(seen.some((one) => one.line > before - 16 && one.line < before - 4)).toBe(true);
			expect(seen.at(-1)).toMatchObject({ line: before - 20, opacity: 0 });
		} finally {
			await page.close();
		}
	});

	it('takes the same times as the fields of an option, and with less motion only fades, in 120 ms', async () => {
		const times = (page: Page, selector: string, names: string[]) =>
			page.raw.evaluate(([selector, names]) => {
				const style = getComputedStyle(document.querySelector(selector as string)!);
				const list = (value: string) => value.split(/, (?![^(]*\))/);
				const [property, duration, delay, easing] = [style.transitionProperty, style.transitionDuration, style.transitionDelay, style.transitionTimingFunction].map(list);
				return (names as string[]).map((name) => { const at = property.indexOf(name); return [name, duration[at], delay[at], easing[at]]; });
			}, [selector, names] as const);
		const [error, fields] = [await openFixture('LineErrorFixture'), await openFixture('LineFieldsFixture')];
		const still = await openFixture('LineErrorFixture', { reducedMotion: true });
		try {
			for (const [mine, theirs] of [['#open-error', '#card-fields'], ['#closed-error', '#transfer-fields']]) {
				expect(await times(error, mine, ['grid-template-rows'])).toEqual(await times(fields, theirs, ['grid-template-rows']));
				expect(await times(error, `${mine} > span`, ['opacity', 'translate'])).toEqual(await times(fields, `${theirs} > fieldset`, ['opacity', 'translate']));
			}
			for (const one of ['#open-error', '#closed-error']) {
				expect(await still.style(one, ['transitionProperty', 'transitionDuration'])).toEqual({ transitionProperty: 'none', transitionDuration: '0s' });
				expect((await times(still, `${one} > span`, ['opacity']))[0].slice(0, 3)).toEqual(['opacity', '0.12s', '0s']);
				expect((await still.style(`${one} > span`, ['translate'])).translate).toBe('none');
			}
		} finally {
			for (const page of [error, fields, still]) await page.close();
		}
	});
});
