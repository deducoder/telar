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
	...['', ' d-btn--primary', ' d-btn--secondary', ' d-btn--text', ' d-btn--danger', ' d-btn--small'].map((modifier) => ({
		name: `d-btn${modifier}`,
		html: `<button class="d-btn${modifier}">Label</button>`,
		touched: '.d-btn',
	})),
	...['', ' d-iconbtn--plain', ' d-iconbtn--solid', ' d-iconbtn--danger', ' d-iconbtn--float'].map((modifier) => ({
		name: `d-iconbtn${modifier}`,
		html: `<button class="d-iconbtn${modifier}" aria-label="Action"></button>`,
		touched: '.d-iconbtn',
	})),
	{ name: 'd-pill', html: '<button class="d-pill">Label</button>', touched: '.d-pill' },
	{ name: 'd-link', html: '<a class="d-link" href="#">Terms and conditions</a>', touched: '.d-link' },
	{ name: 'd-choice', html: '<label class="d-choice"><input class="d-check" type="checkbox"><span>Label</span></label>', touched: '.d-choice' },
	{ name: 'd-disc', html: '<button class="d-disc"><span class="d-disc-t">Label</span></button>', touched: '.d-disc' },
	{ name: 'd-seg', html: '<div class="d-seg"><button>One</button><button>Two</button></div>', touched: '.d-seg > button' },
	{ name: 'd-swatch', html: '<div class="d-swatches"><button class="d-swatch" aria-label="Color"></button></div>', touched: '.d-swatch' },
	{ name: 'd-fieldbtn', html: '<div class="d-field" style="position:relative"><input class="d-input"><button class="d-fieldbtn" aria-label="Action"></button></div>', touched: '.d-fieldbtn' },
	{ name: 'd-stepper', html: '<div class="d-stepper"><button aria-label="Less"></button><output>1</output><button aria-label="More"></button></div>', touched: '.d-stepper button' },
	{ name: 'd-stepper--small', html: '<div class="d-stepper d-stepper--small"><button aria-label="Less"></button><output>1</output><button aria-label="More"></button></div>', touched: '.d-stepper button' },
	{ name: 'd-sort grip', html: '<div class="d-sort"><button class="grip" aria-label="Move"></button></div>', touched: '.grip' },
	{ name: 'd-menu', html: '<div class="d-menu"><button>Option</button></div>', touched: '.d-menu button' },
	{ name: 'd-header nav', html: '<div class="d-header"><nav><a href="#">One</a><a href="#">Two</a></nav></div>', touched: '.d-header nav a' },
	{ name: 'd-tabbar', html: '<div class="d-tabbar" style="--tabs:3"><a href="#">One</a><a href="#">Two</a><a href="#">Three</a></div>', touched: '.d-tabbar a' },
	{ name: 'd-minifoot', html: '<div class="d-minifoot"><a href="#">Terms and conditions</a></div>', touched: '.d-minifoot a' },
	{ name: 'd-foot social', html: '<div class="d-foot"><div class="social"><a href="#" aria-label="Network"></a></div></div>', touched: '.d-foot .social a' },
	{ name: 'd-foot strip', html: '<div class="d-foot"><div class="strip"><a href="#">Terms and conditions</a></div></div>', touched: '.d-foot .strip a' },
	{ name: 'd-tile', html: '<div class="d-tiles"><button class="d-tile"><b>1</b><span>Label</span></button></div>', touched: '.d-tile' },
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

/** The touchable pieces whose area is under `size.touchMin` in height or width, as `name: widthxheight`, with `extra` css after telar.css. */
async function tooSmall(extra = ''): Promise<string[]> {
	const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
	const css = `${read('..', 'dist', 'tokens.css')}${read('telar.css')}${extra}`;
	const small: string[] = [];
	for (const piece of pieces) {
		await page.setContent(`<style>${css}</style><body style="margin:0"><div class="dd" style="width:390px">${piece.html}</div></body>`);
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

	it('pass a piece that looks smaller than 44 but whose touchable area reaches 44, the small stepper', async () => {
		const page = await browser.newPage();
		const css = `${read('..', 'dist', 'tokens.css')}${read('telar.css')}`;
		const piece = pieces.find((candidate) => candidate.name === 'd-stepper--small')!;
		await page.setContent(`<style>${css}</style><div class="dd">${piece.html}</div>`);
		const visible = await page.evaluate(() => document.querySelector('.d-stepper button')!.getBoundingClientRect().width);
		const area = await page.evaluate(`(${touchArea.toString()})(".d-stepper button")`) as { width: number };
		await page.close();
		expect(visible).toBeLessThan(touchMin);
		expect(area.width).toBeGreaterThanOrEqual(touchMin);
	});

	it('pass a piece of exactly 44', async () => {
		const small = await tooSmall('.d-iconbtn{width:44px;height:44px}');
		expect(small.filter((line) => line.startsWith('d-iconbtn:'))).toEqual([]);
	});

	it('fail a piece under 44 in height or in width, naming it', async () => {
		expect(await tooSmall('.d-iconbtn{height:43px}')).toContain('d-iconbtn: 44x43');
		expect(await tooSmall('.d-pill{min-width:0;width:40px;padding:0}')).toContain('d-pill: 40x44');
	});
});
