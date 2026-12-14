import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, type Browser } from 'playwright';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import SegmentedFormFixture from '../../../tests/repo/browser/fixtures/SegmentedFormFixture.svelte';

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
