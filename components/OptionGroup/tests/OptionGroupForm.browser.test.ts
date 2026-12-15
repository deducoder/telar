import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, type Browser } from 'playwright';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import SegmentedFormFixture from '../../../tests/repo/browser/fixtures/SegmentedFormFixture.svelte';
import SwatchFormFixture from '../../../tests/repo/browser/fixtures/SwatchFormFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

describe('a segmented control in a form without JavaScript', () => {
	it('sends the option chosen, and its mark moves there without sliding', async () => {
		bare ??= await chromium.launch();
		const context = await bare.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const { body } = render(SegmentedFormFixture);
		const posts: string[] = [];
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(route.request().postData() ?? '');
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			page.setDefaultTimeout(5000);
			await page.goto('http://telar.test/plan');
			const shown = () => page.locator('#seg .t-seg').evaluate((one) => getComputedStyle(one).getPropertyValue('--shown').trim());
			expect(await shown()).toBe('1');
			await page.click('#seg label:has-text("Único")');
			expect(await shown()).toBe('2');
			const motion = await page.locator('#seg .t-seg-ind').evaluate((one) => getComputedStyle(one).transitionDuration);
			expect(motion.split(', ').every((one) => one === '0s')).toBe(true);
			await page.click('#send');
			await page.waitForTimeout(200);
			expect(posts).toHaveLength(1);
			expect(new URLSearchParams(posts[0]).get('plan')).toBe('c');
			expect(new URLSearchParams(posts[0]).get('how')).toBe('a');
		} finally {
			await context.close();
		}
	});
});

describe('a segmented control in a form with JavaScript', () => {
	it('slides its mark to the option touched', async () => {
		const page = await openFixture('SegmentedFormFixture');
		try {
			await page.raw.click('#seg label:has-text("Único")');
			const motion = await page.evaluate<string>(`getComputedStyle(document.querySelector('#seg .t-seg-ind')).transitionDuration`);
			expect(motion.split(', ').some((one) => one !== '0s')).toBe(true);
			expect(await page.evaluate<string>(`getComputedStyle(document.querySelector('#seg .t-seg')).getPropertyValue('--shown').trim()`)).toBe('2');
			expect(await page.evaluate<string>(`new FormData(document.getElementById('form')).get('plan')`)).toBe('c');
		} finally {
			await page.close();
		}
	});

	it('draws no focus ring on the segment a finger or the mouse chooses', async () => {
		const page = await openFixture('SegmentedFormFixture');
		try {
			await page.raw.click('#seg label:has-text("Único")');
			expect((await page.style('#seg label:has(> input[value="c"])', ['outlineStyle'])).outlineStyle).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('changes the option chosen with the arrows and shows the focus ring of Telar', async () => {
		const page = await openFixture('SegmentedFormFixture');
		try {
			await page.raw.focus('#seg input[value="b"]');
			await page.raw.keyboard.press('ArrowRight');
			expect(await page.evaluate<string>(`new FormData(document.getElementById('form')).get('plan')`)).toBe('c');
			const ring = await page.style('#seg label:has(> input[value="c"])', ['outlineStyle', 'outlineWidth']);
			// Telar's ring of 1.5 as this browser computes it: Chromium rounds it to whole pixels on a screen of one dot per pixel
			const telar = await page.evaluate<string>(`(() => { const e = document.createElement('i'); e.style.outline = '1.5px solid'; document.querySelector('.telar').append(e); const w = getComputedStyle(e).outlineWidth; e.remove(); return w; })()`);
			expect(ring.outlineStyle).toBe('solid');
			expect(ring.outlineWidth).toBe(telar);
		} finally {
			await page.close();
		}
	});
});

describe('a row that is not available', () => {
	it('is at half, does not respond and says why', async () => {
		const page = await openFixture('SegmentedFormFixture');
		try {
			const off = '#rows .t-choice.is-off';
			expect((await page.style(off, ['opacity'])).opacity).toBe('0.5');
			expect(await page.evaluate<string>(`document.querySelector('${off} .x').textContent`)).toBe('Cerrado hoy');
			await page.raw.click(off, { force: true });
			expect(await page.evaluate<string>(`new FormData(document.getElementById('form')).get('how')`)).toBe('a');
		} finally {
			await page.close();
		}
	});
});

describe('swatches and tiles in a form without JavaScript', () => {
	it('mark the option touched and send it with the form', async () => {
		bare ??= await chromium.launch();
		const context = await bare.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const { body } = render(SwatchFormFixture);
		const posts: string[] = [];
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(route.request().postData() ?? '');
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			page.setDefaultTimeout(5000);
			await page.goto('http://telar.test/look');
			const ring = (selector: string) => page.locator(selector).evaluate((one) => getComputedStyle(one).boxShadow);
			const swatch = (value: string) => `#colors .t-swatch:has(> input[value="${value}"])`;
			const tile = (value: string) => `#fonts .t-tile:has(> input[value="${value}"])`;
			expect(await ring(swatch('green'))).not.toBe('none');
			expect(await ring(swatch('blue'))).toBe('none');
			await page.click(swatch('blue'));
			await page.click(tile('mono'));
			expect(await ring(swatch('blue'))).not.toBe('none');
			expect(await ring(swatch('green'))).toBe('none');
			expect(await ring(tile('mono'))).not.toBe('none');
			expect(await ring(tile('serif'))).toBe('none');
			// Each swatch is still a circle of 44 and each tile a box of 88, as the buttons were
			const size = await page.locator(swatch('blue')).evaluate((one) => [one.getBoundingClientRect().width, one.getBoundingClientRect().height]);
			expect(size).toEqual([44, 44]);
			expect(await page.locator(tile('mono')).evaluate((one) => one.getBoundingClientRect().height)).toBe(88);
			await page.click('#send');
			await page.waitForTimeout(200);
			expect(posts).toHaveLength(1);
			expect(new URLSearchParams(posts[0]).get('color')).toBe('blue');
			expect(new URLSearchParams(posts[0]).get('font')).toBe('mono');
		} finally {
			await context.close();
		}
	});
});

describe('swatches and tiles with a name in a form with JavaScript', () => {
	it('choose the option touched, tell the product and say it as a radio with its name', async () => {
		const page = await openFixture('SwatchFormFixture', { touch: true });
		try {
			await page.raw.getByRole('radio', { name: 'Azul' }).tap({ force: true });
			await page.raw.waitForFunction(() => document.querySelector('#color')!.textContent === 'blue');
			expect(await page.raw.getByRole('radio', { name: 'Azul' }).isChecked()).toBe(true);
			expect(await page.raw.getByRole('radiogroup', { name: 'Color' }).count()).toBe(1);
			await page.raw.getByRole('radio', { name: /Mono/ }).tap({ force: true });
			expect(await page.evaluate<string>(`new FormData(document.getElementById('form')).get('font')`)).toBe('mono');
			expect(await page.evaluate<string>(`new FormData(document.getElementById('form')).get('color')`)).toBe('blue');
		} finally {
			await page.close();
		}
	});

	it('change the option chosen with the arrows and show a focus ring on it', async () => {
		const page = await openFixture('SwatchFormFixture');
		try {
			await page.raw.focus('#fonts input[value="serif"]');
			await page.raw.keyboard.press('ArrowRight');
			expect(await page.evaluate<string>(`new FormData(document.getElementById('form')).get('font')`)).toBe('sans');
			expect((await page.style('#fonts .t-tile:has(> input[value="sans"])', ['outlineStyle'])).outlineStyle).toBe('solid');
		} finally {
			await page.close();
		}
	});
});
