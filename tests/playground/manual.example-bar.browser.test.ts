import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const DESKTOP = { width: 1440, height: 900 };

describe('the bar of an example of the manual', () => {
	it('no longer opens the example full screen or in the playground, and their addresses still open as before', async () => {
		const page = await openManual('components/selection', DESKTOP);
		try {
			expect(await page.raw.locator('[data-demo]').count()).toBeGreaterThan(0);
			expect(await page.raw.locator('[data-bar] a[aria-label="Abrir a pantalla completa"], [data-bar] a[aria-label="Abrir en el playground"]').count()).toBe(0);
			const base = page.raw.url().split('?')[0];
			await page.raw.goto(`${base}?screen=components/selection/switch`);
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await page.raw.locator('[data-screen] .t-switch').count()).toBeGreaterThan(0);
			await page.raw.goto(`${base}?piece=Button`);
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await page.raw.locator('.t-btn').count()).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

/** Records what the page copies. With `refused`, the browser does not give the clipboard and only the old command copies. */
async function recordClipboard(page: FixturePage, refused = false) {
	await page.raw.evaluate((refused) => {
		const holder = window as unknown as { __copied?: string };
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: {
				writeText: async (text: string) => {
					if (refused) throw new DOMException('Not allowed', 'NotAllowedError');
					holder.__copied = text;
				}
			}
		});
		if (refused)
			Reflect.set(document, 'execCommand', (command: string) => {
				if (command !== 'copy') return false;
				holder.__copied = (document.activeElement as HTMLTextAreaElement).value;
				return true;
			});
	}, refused);
	return () => page.raw.evaluate(() => (window as unknown as { __copied?: string }).__copied ?? '');
}

/** The code of an example as its open code shows it, line by line. */
const shownCode = (demo: ReturnType<FixturePage['raw']['locator']>) => demo.locator('[data-code] .ln').evaluateAll((nodes) => nodes.map((node) => node.textContent!.replace(/^\d+/, '')).join('\n'));

describe('Copiar código in the bar of an example', () => {
	for (const refused of [false, true]) {
		it(refused ? 'copies with the old command when the browser does not give the clipboard, and answers the same' : 'copies the Svelte of the example without opening its code, turns into a check for 2 s and says "Copiado"', async () => {
			const page = await openManual('components/selection', DESKTOP);
			try {
				const copied = await recordClipboard(page, refused);
				const demo = page.raw.locator('[data-demo]').nth(1);
				const button = demo.locator('[data-bar]').getByRole('button', { name: 'Copiar código' });
				const icon = () => button.locator('path').getAttribute('d');
				const before = await icon();
				await button.click();
				await page.raw.waitForFunction(() => (window as unknown as { __copied?: string }).__copied);
				expect(await demo.locator('[data-code]').isHidden()).toBe(true);
				expect(await demo.locator('[data-bar] [role="status"]').textContent()).toBe('Copiado');
				expect(await icon()).not.toBe(before);
				const text = await copied();
				await demo.getByRole('button', { name: 'Ver código' }).click();
				await demo.locator('[data-code] .ln').first().waitFor();
				await demo.locator('[role="tab"]', { hasText: 'Svelte' }).click().catch(() => undefined);
				expect(text).toBe(await shownCode(demo));
				await page.raw.waitForFunction((d) => document.querySelectorAll('[data-demo]')[1].querySelector('[data-bar] [aria-label="Copiar código"] path')!.getAttribute('d') === d, before, { timeout: 4000 });
				expect(await demo.locator('[data-bar] [role="status"]').textContent()).toBe('');
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

/** What an example shows that a person can change: what is written and chosen in it, what is open, and how many rows and fields it has. */
const stateOf = (demo: ReturnType<FixturePage['raw']['locator']>) =>
	demo.locator('[data-stage]').evaluate((stage) => ({
		values: [...stage.querySelectorAll('input, textarea, select')].map((field) => (field instanceof HTMLInputElement && /checkbox|radio/.test(field.type) ? field.checked : (field as HTMLInputElement).value)),
		expanded: [...stage.querySelectorAll('[aria-expanded]')].map((one) => one.getAttribute('aria-expanded')),
		rows: stage.querySelectorAll('.t-row, li, input').length
	}));

describe('Copiar código in the bar of an example, pressed before its file arrives', () => {
	it('asks for the clipboard inside the press, so a browser that only lets copy while it lasts (Safari) copies the example', async () => {
		const page = await openManual('components/selection', DESKTOP);
		try {
			// The file of the example takes long to come, as on a phone that touches Copiar without passing the pointer over it first
			await page.raw.route(/\.svelte\?.*raw/, async (route) => {
				await new Promise((done) => setTimeout(done, 1500));
				await route.continue();
			});
			await page.raw.evaluate(() => {
				const holder = window as unknown as { __pressing?: boolean; __asked?: boolean[]; __copied?: string };
				holder.__asked = [];
				// The press lasts the task of its click: what the page asks for after it, the browser no longer lets it copy
				document.addEventListener('click', () => {
					holder.__pressing = true;
					setTimeout(() => (holder.__pressing = false));
				}, true);
				Object.defineProperty(navigator, 'clipboard', {
					configurable: true,
					value: {
						write: async (items: ClipboardItem[]) => {
							holder.__asked!.push(!!holder.__pressing);
							if (!holder.__pressing) throw new DOMException('Not allowed', 'NotAllowedError');
							holder.__copied = await (await items[0].getType('text/plain')).text();
						},
						writeText: async (text: string) => {
							holder.__asked!.push(!!holder.__pressing);
							if (!holder.__pressing) throw new DOMException('Not allowed', 'NotAllowedError');
							holder.__copied = text;
						}
					}
				});
				Reflect.set(document, 'execCommand', () => !!holder.__pressing);
			});
			const demo = page.raw.locator('[data-demo]').nth(1);
			await demo.locator('[data-bar]').getByRole('button', { name: 'Copiar código' }).click();
			await page.raw.waitForFunction(() => document.querySelectorAll('[data-demo]')[1].querySelector('[data-bar] [role="status"]')!.textContent === 'Copiado', undefined, { timeout: 8000 });
			const copied = await page.raw.evaluate(() => (window as unknown as { __copied?: string }).__copied ?? '');
			await demo.getByRole('button', { name: 'Ver código' }).click();
			await demo.locator('[data-code] .ln').first().waitFor();
			expect(copied).toBe(await shownCode(demo));
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('Reiniciar ejemplo in the bar of an example', () => {
	const cases: [path: string, id: string, what: string, use: (demo: ReturnType<FixturePage['raw']['locator']>) => Promise<void>][] = [
		['components/inputs', 'field', 'what is written', (demo) => demo.locator('input').first().fill('Hola')],
		['components/selection', 'check-and-radio', 'what is chosen', (demo) => demo.locator('input[type="checkbox"]').first().check()],
		['components/inputs', 'editable-list', 'what is removed', (demo) => demo.getByRole('button', { name: /Quitar/ }).first().click()],
		['components/disclosure', 'closed', 'what is open', (demo) => demo.locator('[data-stage] [aria-expanded="false"]').first().click()]
	];
	for (const [path, id, what, use] of cases)
		it(`brings back ${what} in ${path} as the page opened it, and the page does not move`, async () => {
			const page = await openManual(path, DESKTOP);
			try {
				const demo = page.raw.locator(`[data-demo="${id}"]`);
				await demo.evaluate((node) => node.scrollIntoView({ block: 'center' }));
				const opened = await stateOf(demo);
				await use(demo);
				await page.raw.waitForTimeout(400);
				expect(await stateOf(demo)).not.toEqual(opened);
				const reset = demo.locator('[data-bar]').getByRole('button', { name: 'Reiniciar ejemplo' });
				// The page stays where it was and the box of the example with it; the example takes again the height it opened with
				const place = () => page.raw.evaluate((id) => ({ y: Math.round(scrollY), box: Math.round(document.querySelector(`[data-demo="${id}"]`)!.getBoundingClientRect().top) }), id);
				// The button in sight first: a click would bring it into sight and move the page by itself
				await reset.scrollIntoViewIfNeeded();
				const before = await place();
				await reset.click();
				await page.raw.waitForTimeout(400);
				expect(await stateOf(demo)).toEqual(opened);
				expect(await place()).toEqual(before);
				expect(await reset.evaluate((node) => node === document.activeElement)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
});

describe('Ver en GitHub in the bar of an example', () => {
	it('opens in another tab the file of that example at the tag of the version the manual shows', async () => {
		const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };
		const page = await openManual('components/selection', DESKTOP);
		try {
			const link = page.raw.locator('[data-demo="switch"] [data-bar]').getByRole('link', { name: 'Ver en GitHub' });
			expect(await link.getAttribute('href')).toBe(`https://github.com/deducoder/telar/blob/v${version}/tests/playground/manual/docs/selection/switch.svelte`);
			expect(await link.getAttribute('target')).toBe('_blank');
			expect(await link.getAttribute('rel')).toContain('noopener');
			expect(await page.raw.locator('[data-demo]').count()).toBe(await page.raw.locator('[data-bar]').getByRole('link', { name: 'Ver en GitHub' }).count());
		} finally {
			await page.close();
		}
	}, 60000);
});

/** The controls of the bar of an example, left to right: their name for a screen reader and where they are in the bar. */
const controlsOf = (demo: ReturnType<FixturePage['raw']['locator']>) =>
	demo.locator('[data-bar]').evaluate((bar) => {
		const frame = bar.getBoundingClientRect();
		return [...bar.querySelectorAll('button, a')]
			.map((one) => ({ name: one.getAttribute('aria-label') ?? one.textContent!.trim(), box: one.getBoundingClientRect() }))
			.sort((a, b) => a.box.left - b.box.left)
			.map(({ name, box }) => ({ name, left: Math.round(box.left - frame.left), right: Math.round(frame.right - box.right), inside: box.left >= frame.left && box.right <= frame.right }));
	});

describe('the bar of every example', () => {
	it('has Ver código on the left and, on the right, Copiar código, Reiniciar ejemplo and Ver en GitHub, each with its name', async () => {
		const page = await openManual('components/buttons', DESKTOP);
		try {
			const demos = page.raw.locator('[data-demo]');
			const count = await demos.count();
			expect(count).toBeGreaterThan(10);
			for (let index = 0; index < count; index++) {
				const controls = await controlsOf(demos.nth(index));
				expect(controls.map((one) => one.name), `demo ${index}`).toEqual(['Ver código', 'Copiar código', 'Reiniciar ejemplo', 'Ver en GitHub']);
				// Ver código at the start of the bar, the three actions together at its end
				expect(controls[0].left, `demo ${index}`).toBeLessThan(16);
				expect(controls[3].right, `demo ${index}`).toBeLessThan(16);
				expect(controls[1].left - controls[0].left, `demo ${index}`).toBeGreaterThan(300);
			}
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the bar of an example on a phone of 390', () => {
	it('fits its four controls inside the box of the example, with Ver código in words, closed and open', async () => {
		const page = await openManual('components/buttons', { width: 390, height: 844, touch: true });
		try {
			const demos = page.raw.locator('[data-demo]');
			for (let index = 0; index < (await demos.count()); index++) {
				const demo = demos.nth(index);
				for (const open of [false, true]) {
					if (open) await demo.locator('[data-bar] button[aria-expanded]').tap();
					const controls = await controlsOf(demo);
					expect(controls.map((one) => one.name), `demo ${index}`).toEqual([open ? 'Ocultar código' : 'Ver código', 'Copiar código', 'Reiniciar ejemplo', 'Ver en GitHub']);
					expect(controls.every((one) => one.inside), `demo ${index} ${open ? 'open' : 'closed'}`).toBe(true);
					// No control is cut or squeezed: each keeps its whole label and its size of 44
					const sizes = await demo.locator('[data-bar]').evaluate((bar) => [...bar.querySelectorAll('button, a')].map((one) => [one.scrollWidth <= one.clientWidth, Math.round(one.getBoundingClientRect().height)]));
					expect(sizes.every(([whole]) => whole), `demo ${index}`).toBe(true);
					expect(sizes.slice(1).map(([, height]) => height), `demo ${index}`).toEqual([44, 44, 44]);
				}
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 120000);
});
