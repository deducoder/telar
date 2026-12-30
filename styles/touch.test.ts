import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const read = (...path: string[]) => readFileSync(join(here, ...path), 'utf8');
const touchMin = parseFloat(JSON.parse(read('..', 'tokens', 'tokens.json')).size.touchMin);

/** A touchable piece of telar.css: the markup to draw it, and the selector of the element that is touched.
 *  A piece that is only text (a link) is as wide as its label, which the CSS does not set: it is drawn with a label of usual length. */
type Piece = { name: string; html: string; touched: string };

const pieces: Piece[] = [
	...['', ' t-btn--primary', ' t-btn--secondary', ' t-btn--text', ' t-btn--danger', ' t-btn--small'].map((modifier) => ({
		name: `t-btn${modifier}`,
		html: `<button class="t-btn${modifier}">Label</button>`,
		touched: '.t-btn',
	})),
	...['', ' t-iconbtn--plain', ' t-iconbtn--danger', ' t-iconbtn--float', ' t-iconbtn--large', ' t-iconbtn--small'].map((modifier) => ({
		name: `t-iconbtn${modifier}`,
		html: `<button class="t-iconbtn${modifier}" aria-label="Action"></button>`,
		touched: '.t-iconbtn',
	})),
	{ name: 't-search', html: '<button class="t-search"><span>Label</span></button>', touched: '.t-search' },
	{ name: 't-pill', html: '<button class="t-pill">Label</button>', touched: '.t-pill' },
	{ name: 't-link', html: '<a class="t-link" href="#">Terms and conditions</a>', touched: '.t-link' },
	{ name: 't-choice', html: '<label class="t-choice"><input class="t-check" type="checkbox"><span>Label</span></label>', touched: '.t-choice' },
	{ name: 't-disc', html: '<button class="t-disc"><span class="t-disc-t">Label</span></button>', touched: '.t-disc' },
	{ name: 't-seg', html: '<div class="t-seg"><button>One</button><button>Two</button></div>', touched: '.t-seg > button' },
	{ name: 't-swatch', html: '<div class="t-swatches"><button class="t-swatch" aria-label="Color"></button></div>', touched: '.t-swatch' },
	{ name: 't-fieldbtn', html: '<div class="t-field" style="position:relative"><input class="t-input"><button class="t-fieldbtn" aria-label="Action"></button></div>', touched: '.t-fieldbtn' },
	{ name: 't-stepper', html: '<div class="t-stepper"><button aria-label="Less"></button><output>1</output><button aria-label="More"></button></div>', touched: '.t-stepper button' },
	{ name: 't-stepper--small', html: '<div class="t-stepper t-stepper--small"><button aria-label="Less"></button><output>1</output><button aria-label="More"></button></div>', touched: '.t-stepper button' },
	{ name: 't-grip', html: '<button class="t-grip" aria-label="Move"></button>', touched: '.t-grip' },
	{ name: 't-menu', html: '<div class="t-menu"><button>Option</button></div>', touched: '.t-menu button' },
	{ name: 't-header nav', html: '<div class="t-header"><nav><a href="#">One</a><a href="#">Two</a></nav></div>', touched: '.t-header nav a' },
	{ name: 't-tabbar', html: '<div class="t-tabbar" style="--tabs:3"><a href="#">One</a><a href="#">Two</a><a href="#">Three</a></div>', touched: '.t-tabbar a' },
	{ name: 't-minifoot', html: '<div class="t-minifoot"><a href="#">Terms and conditions</a></div>', touched: '.t-minifoot a' },
	{ name: 't-foot social', html: '<div class="t-foot"><div class="social"><a href="#" aria-label="Network"></a></div></div>', touched: '.t-foot .social a' },
	{ name: 't-foot strip', html: '<div class="t-foot"><div class="strip"><a href="#">Terms and conditions</a></div></div>', touched: '.t-foot .strip a' },
	{ name: 't-pagination', html: '<nav class="t-pagination"><div class="t-pagination-row"><a href="#">1</a></div></nav><style>.t-pagination{width:640px}</style>', touched: '.t-pagination a' },
	{ name: 't-pagination short', html: '<nav class="t-pagination"><div class="t-pagination-row"><a class="t-pagination-step" href="#"><span>Next</span></a></div></nav>', touched: '.t-pagination a' },
	{ name: 't-tile', html: '<div class="t-tiles"><button class="t-tile"><b>1</b><span>Label</span></button></div>', touched: '.t-tile' },
];

/** The touchable area of the element: its box and the box of a ::before or ::after that extends it. Runs in the browser. */
function touchArea(selector: string): { width: number; height: number } {
	const element = document.querySelector(selector) as HTMLElement;
	const box = element.getBoundingClientRect();
	let [left, top, right, bottom] = [box.left, box.top, box.right, box.bottom];
	for (const pseudo of ['::before', '::after']) {
		const style = getComputedStyle(element, pseudo);
		if (style.content === 'none' || style.position !== 'absolute') continue;
		const pseudoLeft = box.left + element.clientLeft + parseFloat(style.left);
		const pseudoTop = box.top + element.clientTop + parseFloat(style.top);
		left = Math.min(left, pseudoLeft);
		top = Math.min(top, pseudoTop);
		right = Math.max(right, pseudoLeft + parseFloat(style.width));
		bottom = Math.max(bottom, pseudoTop + parseFloat(style.height));
	}
	return { width: right - left, height: bottom - top };
}

let browser: Browser;
beforeAll(async () => {
	browser = await chromium.launch();
});
afterAll(async () => {
	await browser.close();
});

/** The styles of a computer with a mouse whose screen can also be touched: the browser of the tests has no such one, so its condition is met by hand. */
const withFinger = () => {
	const css = read('telar.css');
	expect(css).toContain('@media (any-pointer:coarse)');
	return css.replaceAll('@media (any-pointer:coarse)', '@media all');
};

/** The touchable pieces whose area is under `size.touchMin` in height or width, as `name: widthxheight`, with `extra` css after telar.css. */
async function tooSmall(extra = '', { width, hasTouch } = { width: 390, hasTouch: true }): Promise<string[]> {
	const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch, isMobile: hasTouch });
	const css = `${read('..', 'dist', 'tokens.css')}${hasTouch ? read('telar.css') : withFinger()}${extra}`;
	const small: string[] = [];
	for (const piece of pieces) {
		await page.setContent(`<style>${css}</style><body style="margin:0"><div class="telar" style="width:390px">${piece.html}</div></body>`);
		const { width, height } = await page.evaluate(`(${touchArea.toString()})(${JSON.stringify(piece.touched)})`) as { width: number; height: number };
		if (width < touchMin || height < touchMin) small.push(`${piece.name}: ${width}x${height}`);
	}
	await page.close();
	return small;
}

describe('touchable pieces of telar.css', () => {
	it('measure at least size.touchMin in width and height', async () => {
		expect(await tooSmall()).toEqual([]);
	});

	it('also on a computer with a mouse whose screen can be touched, where a button is 40 or 32', async () => {
		expect(await tooSmall('', { width: 1280, hasTouch: false })).toEqual([]);
	});

	it('takes nothing from the one 8 beside it, on a computer where each one is 32', async () => {
		const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
		const one = (id: string) => `<button class="t-iconbtn t-iconbtn--small" id="${id}" aria-label="${id}"></button>`;
		await page.setContent(`<style>${read('..', 'dist', 'tokens.css')}${withFinger()}</style><div class="telar" style="padding:40px"><div style="display:flex;gap:8px">${one('a')}${one('b')}</div></div>`);
		const found = await page.evaluate(() => {
			const [a, b] = ['a', 'b'].map((id) => document.getElementById(id)!.getBoundingClientRect());
			const y = a.top + 16;
			return { apart: b.left - a.right, hit: [a.left - 5, a.right - 1, b.left + 1, b.right + 5].map((x) => document.elementFromPoint(x, y)?.id) };
		});
		await page.close();
		expect(found).toEqual({ apart: 8, hit: ['a', 'a', 'b', 'b'] });
	});

	it('pass a piece that looks smaller than 44 but whose touchable area reaches 44, the small stepper', async () => {
		const page = await browser.newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
		const css = `${read('..', 'dist', 'tokens.css')}${read('telar.css')}`;
		const piece = pieces.find((candidate) => candidate.name === 't-stepper--small')!;
		await page.setContent(`<style>${css}</style><div class="telar">${piece.html}</div>`);
		const visible = await page.evaluate(() => document.querySelector('.t-stepper button')!.getBoundingClientRect().width);
		const area = await page.evaluate(`(${touchArea.toString()})(".t-stepper button")`) as { width: number };
		await page.close();
		expect(visible).toBeLessThan(touchMin);
		expect(area.width).toBeGreaterThanOrEqual(touchMin);
	});

	it('pass a piece of exactly 44', async () => {
		const small = await tooSmall('.t-grip{width:44px;height:44px}');
		expect(small.filter((line) => line.startsWith('t-grip:'))).toEqual([]);
	});

	it('fail a piece under 44 in height or in width, naming it', async () => {
		expect(await tooSmall('.t-grip{height:43px}')).toContain('t-grip: 44x43');
		expect(await tooSmall('.t-pill{min-width:0;width:40px;padding:0}')).toContain('t-pill: 40x44');
	});
});
