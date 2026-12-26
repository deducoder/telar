import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

/** A color role as the browser computes it. */
const role = (page: FixturePage, name: string) =>
	page.raw.evaluate((variable) => {
		const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		probe.style.color = `var(${variable})`;
		const { color } = getComputedStyle(probe);
		probe.remove();
		return color;
	}, name);

describe('the answer of a field', () => {
	for (const theme of behaviorThemes) {
		it(`is in the tone of its status, and a checked one has its border too (${theme})`, async () => {
			const page = await openFixture('FieldStyleFixture', { theme });
			try {
				expect((await page.style('#running .t-help', ['color'])).color).toBe(await role(page, '--info'));
				expect((await page.style('#done .t-help', ['color'])).color).toBe(await role(page, '--success'));
				expect((await page.style('#done .t-input', ['borderTopColor'])).borderTopColor).toBe(await role(page, '--success'));
			} finally {
				await page.close();
			}
		});
	}

	it('goes 8 under the field with the count at the other end, and takes no room while there is nothing to say', async () => {
		const page = await openFixture('FieldStyleFixture');
		try {
			const field = await page.rect('#help');
			expect((await page.rect('#help .t-help')).top - (await page.rect('#a')).bottom).toBe(8);
			expect((await page.rect('#help .t-field-foot > .t-help')).right).toBe(field.right);
			expect((await page.rect('#help .t-help')).left).toBe(field.left);
			expect((await page.rect('#bare')).bottom).toBe((await page.rect('#b')).bottom);
			expect((await page.style('#bare .t-field-foot', ['display'])).display).not.toBe('none');
			expect((await page.style('#help .t-label-opt', ['color'])).color).toBe(await role(page, '--text-muted'));
		} finally {
			await page.close();
		}
	});
});

describe('what goes at the start and at the end of a field', () => {
	it('leaves 12 between a wide prefix or unit and what is typed, a sign keeps the 44 of an icon, and nothing takes no room', async () => {
		const page = await openFixture('FieldStyleFixture');
		try {
			const padding = (id: string) => page.style(`${id} .t-input`, ['paddingLeft', 'paddingRight']);
			expect(await padding('#plain')).toEqual({ paddingLeft: '16px', paddingRight: '16px' });
			expect(await padding('#money')).toEqual({ paddingLeft: '44px', paddingRight: '16px' });
			expect(await padding('#phone')).toEqual({ paddingLeft: '58px', paddingRight: '16px' });
			expect(await padding('#usd')).toEqual({ paddingLeft: '44px', paddingRight: '62px' });
		} finally {
			await page.close();
		}
	});
});

describe('a prefix in a range', () => {
	it('keeps its room, so what is typed is never over it', async () => {
		const page = await openFixture('FieldStyleFixture');
		try {
			const padding = await page.raw.locator('#range .t-input').evaluateAll((inputs) => inputs.map((one) => getComputedStyle(one).paddingLeft));
			// The sign starts at 16, and 6 stay between it and what is typed
			expect(padding).toEqual(['32px', '52px']);
		} finally {
			await page.close();
		}
	});
});

describe('the symbol of what is running', () => {
	const moving = (page: FixturePage, selector: string) => page.raw.evaluate((one) => [...document.querySelector(one)!.children].map((part) => getComputedStyle(part).animationName), selector);

	it('turns only its arc around its center, one turn in two of --motion-spin', async () => {
		const page = await openFixture('FieldStyleFixture');
		try {
			expect(await moving(page, '#running .t-ico')).toEqual(['none', 't-spin', 'none']);
			const arc = await page.style('#running .t-ico > path', ['animationDuration', 'animationIterationCount', 'transformOrigin']);
			expect(arc).toEqual({ animationDuration: '1.6s', animationIterationCount: 'infinite', transformOrigin: '12px 12px' });
		} finally {
			await page.close();
		}
	});

	it('stands still with less motion', async () => {
		const page = await openFixture('FieldStyleFixture', { reducedMotion: true });
		try {
			expect(await moving(page, '#running .t-ico')).toEqual(['none', 'none', 'none']);
		} finally {
			await page.close();
		}
	});
});

describe('an action that comes in and out of its place', () => {
	const look = (page: FixturePage, selector: string) => page.style(selector, ['opacity', 'scale', 'visibility']);
	const OUT = { opacity: '0', scale: '0.6', visibility: 'hidden' };
	const IN = { opacity: '1', scale: 'none', visibility: 'visible' };
	const times = (page: FixturePage, selector: string) => page.style(selector, ['transitionProperty', 'transitionDuration', 'transitionDelay']);

	it('fades with a short scale, faster out than in, and one icon waits for the other to go', async () => {
		const page = await openFixture('FieldStyleFixture');
		try {
			expect(await look(page, '#clear')).toEqual(IN);
			expect(await times(page, '#clear')).toEqual({ transitionProperty: 'opacity, scale', transitionDuration: '0.2s, 0.2s', transitionDelay: '0s, 0s' });
			expect(await times(page, '#swap > :first-child')).toEqual({ transitionProperty: 'opacity, scale', transitionDuration: '0.2s, 0.2s', transitionDelay: '0.15s' });
			await page.raw.click('#change');
			await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#swap > :first-child')!).visibility === 'hidden' && document.getAnimations().every((one) => one.effect?.getTiming().iterations === Infinity));
			expect(await look(page, '#clear')).toEqual(OUT);
			expect(await look(page, '#swap > :first-child')).toEqual(OUT);
			expect(await look(page, '#swap > :last-child')).toEqual(IN);
			expect((await times(page, '#clear')).transitionDuration).toBe('0.15s, 0.15s, 0s');
			expect((await page.rect('#swap')).width).toBe(24);
		} finally {
			await page.close();
		}
	});

	it('only fades a text, which keeps its size, in the room of the longest one and centered in it', async () => {
		const page = await openFixture('FieldStyleFixture');
		try {
			const before = [await page.rect('#words'), await page.rect('#words > :first-child'), await page.rect('#words > :last-child')];
			expect(before[0].width).toBe(before[2].width);
			expect(before[1].width).toBeLessThan(before[2].width);
			expect(before[1].left + before[1].width / 2).toBeCloseTo(before[0].left + before[0].width / 2, 0);
			expect(await times(page, '#words > :first-child')).toEqual(await times(page, '#swap > :first-child'));
			await page.raw.click('#change');
			await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#words > :first-child')!).visibility === 'hidden' && document.getAnimations().every((one) => one.effect?.getTiming().iterations === Infinity));
			expect(await look(page, '#words > :first-child')).toEqual({ ...OUT, scale: 'none' });
			expect(await look(page, '#words > :last-child')).toEqual(IN);
			expect((await page.rect('#words')).width).toBe(before[0].width);
		} finally {
			await page.close();
		}
	});

	it('only fades with less motion', async () => {
		const page = await openFixture('FieldStyleFixture', { reducedMotion: true });
		try {
			await page.raw.click('#change');
			expect((await page.style('#clear', ['scale'])).scale).toBe('none');
			expect((await page.style('#swap > :first-child', ['scale'])).scale).toBe('none');
		} finally {
			await page.close();
		}
	});
});
