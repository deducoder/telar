import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
/** Every page of components written from its board: each of its examples is checked. */
const boards = readdirSync(fileURLToPath(new URL('./manual/docs/', import.meta.url)))
	.filter((name) => name.endsWith('.ts') && name !== 'types.ts')
	.map((name) => `components/${name.replace(/\.ts$/, '')}`);
/** The pages whose examples have nothing to tap: a tap there has nowhere to go, and one that appears has to come out of this list. */
const still = ['components/avatar'];
/** What a person can tap in an example. */
const TAPPABLE = 'a[href], button, summary, label, input, select, textarea, [role="button"], [role="tab"], [tabindex]';

describe('a tap on an element of an example of the manual', () => {
	it('leaves the page where it was and its address as it was, on the destinations of the Top bar of Navigation', async () => {
		const page = await openManual('components/navigation', PHONE);
		try {
			const demo = page.raw.locator('[data-demo="header"]');
			const links = demo.locator('.t-header nav a');
			expect(await links.count()).toBe(3);
			// Down the page, so that going back to its start would be seen
			await links.first().evaluate((link) => link.scrollIntoView({ block: 'center' }));
			for (let i = 0; i < 3; i++) {
				await links.nth(i).scrollIntoViewIfNeeded();
				const before = await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }));
				expect(before.y).toBeGreaterThan(0);
				await links.nth(i).tap();
				await page.raw.waitForTimeout(300);
				expect(await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }))).toEqual(before);
			}
			// The buttons of the Header are tapped too: they stay where they are
			for (const name of ['Regresar', 'Más']) {
				const button = demo.getByRole('button', { name }).last();
				await button.scrollIntoViewIfNeeded();
				const before = await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }));
				await button.tap();
				await page.raw.waitForTimeout(300);
				expect(await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }))).toEqual(before);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves the example full screen where it was and its address as it was', async () => {
		const page = await openManual('components/footer', PHONE);
		try {
			await page.raw.goto(`${page.raw.url().split('?')[0]}?screen=components/footer/content-footer`);
			await page.raw.waitForSelector('[data-screen]');
			for (const name of ['Abrir mapa', 'Privacidad']) {
				const link = page.raw.locator('[data-screen]').getByRole('link', { name, exact: true });
				await link.scrollIntoViewIfNeeded();
				const before = await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }));
				await link.tap();
				await page.raw.waitForTimeout(300);
				expect(await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }))).toEqual(before);
			}
			// Its own way back still goes back
			await page.raw.getByRole('link', { name: 'Volver' }).tap();
			await page.raw.waitForSelector('[data-demo="content-footer"]');
		} finally {
			await page.close();
		}
	}, 60000);

	it('reads every page of components', () => expect(boards.length).toBeGreaterThan(10));

	it.each(boards)('takes %s nowhere, whatever element of whatever example it is', async (path) => {
		const page = await openManual(path, PHONE);
		try {
			await page.raw.waitForSelector('[data-stage]');
			const found = await page.raw.evaluate(async (tappable) => {
				const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
				// Where the page is on the screen: an open layer fixes the body there, and `scrollY` reads 0 meanwhile
				const at = () => Math.round(-document.body.getBoundingClientRect().top);
				const found: string[] = [];
				let count = 0;
				// Each example, and each state of the ones that gather several
				const shown = [...document.querySelectorAll<HTMLElement>('[data-stage]')].flatMap((stage) => {
					const pills = [...(stage.closest('[data-demo]')?.querySelectorAll<HTMLElement>('[data-states] button') ?? [])];
					return pills.length ? pills.map((pill) => ({ stage, pill })) : [{ stage, pill: undefined }];
				});
				for (const { stage, pill } of shown) {
					const demo = pill?.id ?? stage.closest('[data-demo]')?.getAttribute('data-demo') ?? 'the table of states';
					pill?.click();
					await frame();
					// A piece drawn open lives in a window of its own: its elements are the ones tapped
					const own = stage.querySelector('iframe');
					const drawn = () => own?.contentDocument?.querySelector<HTMLElement>('.telar:not([inert]) [data-drawn]');
					const ready = async () => {
						if (!own) return;
						own.scrollIntoView({ block: 'center' });
						for (let tries = 0; drawn()?.dataset.drawn !== `${own.dataset.file} ${own.dataset.turn}`; tries++) {
							if (tries > 200) throw new Error(`${demo} is not drawn open`);
							await new Promise((done) => setTimeout(done, 50));
						}
					};
					await ready();
					// What is inert, as the states of a table or a button that is not in view, nobody can tap, and one that a tap takes out would not come back
					const all = () => [...(drawn() ?? stage).querySelectorAll<HTMLElement>(tappable)].filter((one) => !one.closest('[inert]'));
					// A button that waits says so with `aria-disabled` at once, and shows it a moment after
					const busy = () => !!drawn()?.querySelector('.t-btn[aria-disabled="true"]');
					const address = () => location.href + (own?.contentWindow!.location.href ?? '');
					let elements = all();
					for (let i = 0; i < elements.length; i++) {
						count++;
						// Nobody can tap what an earlier tap took out of the page: the example opens again and its element is tapped there.
						// A piece in its own window opens again for each one: the tap before may have closed it, and it is still on its way out
						if (!elements[i].isConnected || (own && i > 0)) {
							stage.closest('[data-demo]')!.querySelector<HTMLElement>('[data-bar] [aria-label="Reiniciar ejemplo"]')!.click();
							await frame();
							await ready();
							elements = all();
						}
						const element = elements[i];
						if (!element) {
							found.push(`${demo}: the element ${i} is not in the example when it opens again`);
							break;
						}
						element.scrollIntoView({ block: 'center' });
						await frame();
						const y = at();
						const href = location.href;
						const both = address();
						const wasBusy = busy();
						element.click();
						await frame();
						if (at() !== y || address() !== both) found.push(`${demo}: ${element.outerHTML.slice(0, 80)} ${y} → ${at()} ${location.href.replace(href, '…')}`);
						if (location.href !== href) history.replaceState(history.state, '', href);
						// What the tap sent is answered here: an answer that comes later takes the page to its field, with another example in view
						for (const since = performance.now(); !wasBusy && busy() && performance.now() - since < 5000; ) await frame();
						// A layer the element opened is closed again before the next one
						document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
						await frame();
					}
				}
				return { count, found };
			}, TAPPABLE);
			if (still.includes(path)) expect(found.count).toBe(0);
			else expect(found.count).toBeGreaterThan(0);
			expect(found.found).toEqual([]);
		} finally {
			await page.close();
		}
	}, 120000);
});
