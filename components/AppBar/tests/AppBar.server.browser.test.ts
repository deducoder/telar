import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, webkit, type Browser } from 'playwright';
import { closeHarness, currentEngine, openFixture } from '../../../tests/browser/harness';
import AppBarFixture from '../../../tests/browser/fixtures/AppBarFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

/** Only one of the two pages loads the fonts of Telar: with the same letter in both, what is left is what draws them. */
const FACE = '*{font-family:sans-serif!important}';

/** Every piece of the head that is seen, with its place and its size. */
const drawn = () =>
	[...document.querySelectorAll('.t-appbar :is(h1,p,a,button):not([role="menuitem"])')]
		.filter((one) => (one as HTMLElement).checkVisibility({ visibilityProperty: true }))
		.map((one) => {
			const { left, top, width, height } = one.getBoundingClientRect();
			return [one.getAttribute('aria-label') ?? one.textContent, ...[left, top, width, height].map(Math.round)];
		});

/** What the server sends, drawn with JavaScript off, and what the page draws once it runs. */
async function both(width: number, props: Record<string, string>) {
	bare ??= await (currentEngine() === 'webkit' ? webkit : chromium).launch();
	const context = await bare.newContext({ viewport: { width, height: 844 }, javaScriptEnabled: false });
	const page = await context.newPage();
	const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
	const { body } = render(AppBarFixture, { props });
	await page.route('http://telar.test/**', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${css}${FACE}</style></head><body style="margin:0">${body}</body></html>` }));
	const live = await openFixture('AppBarFixture', { width, height: 844, props });
	try {
		await page.goto('http://telar.test/');
		await live.raw.addStyleTag({ content: FACE });
		return { before: await page.evaluate(drawn), after: await live.raw.evaluate(drawn) };
	} finally {
		await context.close();
		await live.close();
	}
}

describe('AppBar before JavaScript', () => {
	it('is drawn on a phone as it is once the page runs, with the way back, the title and the button of the product', async () => {
		const { before, after } = await both(390, { back: 'yes', own: 'yes', subtitle: 'Los de hoy' });
		expect(before.map(([name]) => name)).toEqual(['Regresar a Inicio', 'Crear', 'Elementos', 'Los de hoy']);
		expect(before.slice(0, 3).map((one) => one.slice(1, 3))).toEqual([[16, 20], [330, 20], [16, 76]]);
		expect(before).toEqual(after);
	});

	it('is drawn on a computer as it is once the page runs, with the main action written once', async () => {
		const { before, after } = await both(1280, { back: 'yes', acts: '3' });
		expect(before.map(([name]) => name)).toEqual(['Regresar a Inicio', 'Buscar', 'Crear elemento', 'Más opciones', 'Elementos']);
		expect(before.at(-1)!.slice(1, 3)).toEqual([16, 52]);
		expect(before).toEqual(after);
	});

	it('is at its place when it is sticky, and leaves with the page as one that is not', async () => {
		const { before, after } = await both(390, { back: 'yes', acts: '2', sticky: 'yes' });
		expect(before.map(([name]) => name)).toEqual(['Regresar a Inicio', 'Crear elemento', 'Buscar', 'Elementos']);
		expect(before).toEqual(after);
	});
});
