import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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

	it('draws no button of the browser in a search, as Field brings its own', () => {
		const css = readFileSync(fileURLToPath(new URL('./telar.css', import.meta.url)), 'utf8');
		expect(css).toContain('.t-input[type=search]::-webkit-search-cancel-button{display:none}');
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
