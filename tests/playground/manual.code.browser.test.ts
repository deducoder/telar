import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, openManual, type FixturePage, behaviorThemes } from '../browser/harness';

afterAll(closeHarness);

const demo = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const lines = (scope: ReturnType<typeof demo>) => scope.locator('.ln').evaluateAll((nodes) => nodes.map((node) => node.textContent!.replace(/^\d+/, '')).join('\n'));

/** Records what the page copies: only Chromium lets a test read the clipboard, and WebKit would ask the person. */
async function recordClipboard(page: FixturePage) {
	await page.raw.evaluate(() => {
		const holder = window as unknown as { __copied?: string };
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => void (holder.__copied = text) } });
	});
	return () => page.raw.evaluate(() => (window as unknown as { __copied?: string }).__copied ?? '');
}

for (const theme of behaviorThemes) {
	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		const phone = name === 'a phone';
		describe(`the code of an example in the manual, on ${name} (${theme})`, () => {
			const press = (target: ReturnType<FixturePage['raw']['locator']>) => (phone ? target.tap() : target.click());

			it('gives every example of the page a closed "Ver código" button, with no code drawn until it is opened', async () => {
				const page = await openManual('components/sheets', { theme, ...size });
				try {
					// The one to try shows its code from the start on a computer: it changes with its controls
					const others = '[data-demo]:not([data-try])';
					const examples = await page.raw.locator(others).count();
					expect(examples).toBeGreaterThan(4);
					const buttons = page.raw.locator(`${others} button[aria-expanded]`, { hasText: 'Ver código' });
					expect(await buttons.count()).toBe(examples);
					expect(await page.raw.locator(`${others} button[aria-expanded="true"]`).count()).toBe(0);
					expect(await page.raw.locator(`${others} .t-codeblock`).count()).toBe(0);
				} finally {
					await page.close();
				}
			});

			it('opens the code of an example that is only classes, with its file, in Svelte alone, and closes it', async () => {
				const page = await openManual('components/line-items', { theme, ...size });
				try {
					const on = demo(page, 'read');
					const button = on.getByRole('button', { name: 'Ver código' });
					await press(button);
					expect(await on.getByRole('button', { name: 'Ocultar código' }).getAttribute('aria-expanded')).toBe('true');
					expect(await on.locator('.t-codeblock-file').textContent()).toBe('Read.svelte');
					expect(await on.locator('.t-codeblock-kind').isVisible()).toBe(!phone);
					expect(await on.locator('[role="tab"]').count()).toBe(0);
					expect(await lines(on)).toContain('t-li');
					// Only that example opened
					expect(await page.raw.locator('[data-demo]:not([data-try]) .t-codeblock').count()).toBe(1);
					await press(on.getByRole('button', { name: 'Ocultar código' }));
					expect(await on.locator('.t-codeblock').count()).toBe(0);
					expect(await on.getByRole('button', { name: 'Ver código' }).getAttribute('aria-expanded')).toBe('false');
				} finally {
					await page.close();
				}
			});

			it('shows the Svelte of an example with a component, and its HTML in the other tab, read from what the page draws', async () => {
				const page = await openFixture('ManualExamplesFixture', { theme, ...size });
				try {
					const steps = demo(page, 'vertical');
					await press(steps.getByRole('button', { name: 'Ver código' }));
					// The code of an example is asked for when it opens: its tabs show once it has come
					await steps.locator('[role="tab"]').first().waitFor();
					expect(await steps.locator('[role="tab"]').allTextContents()).toEqual(['Svelte', 'HTML']);
					expect(await steps.locator('.t-codeblock-file').textContent()).toBe('Vertical.svelte');
					const svelte = await lines(steps);
					expect(await lines(steps)).toBe(svelte);
					expect(svelte).toContain("import Steps from '@deducoder/telar/components/Steps.svelte';");
					await press(steps.locator('[role="tab"]', { hasText: 'HTML' }));
					const html = await lines(steps);
					// It is the DOM of the example: the steps with their classes, and nothing of Svelte
					expect(html).toContain('t-step');
										expect(html).not.toMatch(/svelte-|<!--|import /);
					const drawn = await steps.locator('[data-stage] button').count();
					expect(html.match(/<button/g)!.length).toBe(drawn);
				} finally {
					await page.close();
				}
			});

			it('copies the code of the chosen tab of an example and says "Copiado"', async () => {
				const page = await openFixture('ManualExamplesFixture', { theme, ...size });
				try {
					const copied = await recordClipboard(page);
					const steps = demo(page, 'vertical');
					await press(steps.getByRole('button', { name: 'Ver código' }));
					await press(steps.locator('[data-code]').getByRole('button', { name: 'Copiar código' }));
					await steps.locator('.t-codeblock-copied').waitFor();
					expect(await steps.locator('.t-codeblock-copied').textContent()).toBe('Copiado');
					expect(await copied()).toBe(await lines(steps));
					await press(steps.locator('[role="tab"]', { hasText: 'HTML' }));
					await press(steps.locator('[data-code]').getByRole('button', { name: 'Copiar código' }));
					await page.raw.waitForFunction(() => (window as unknown as { __copied?: string }).__copied?.startsWith('<'));
					expect(await copied()).toBe(await lines(steps));
				} finally {
					await page.close();
				}
			});

			it(phone ? 'draws the code compact on the phone: the whole width with 16 of margin, no kind' : 'draws the code in its full width, with its kind', async () => {
				const page = await openFixture('ManualExamplesFixture', { theme, ...size });
				try {
					const steps = demo(page, 'vertical');
					await press(steps.getByRole('button', { name: 'Ver código' }));
					const block = steps.locator('.t-codeblock');
					expect(await block.evaluate((node) => node.classList.contains('t-codeblock--compact'))).toBe(phone);
					const box = await page.rect('[data-demo="vertical"] .t-codeblock');
					if (phone) {
						// The frame of the example keeps the 16 of margin; the code fills it inside its 1px line
						const frame = await page.rect('[data-demo="vertical"]');
						expect([Math.round(frame.left), Math.round(390 - frame.right)]).toEqual([16, 16]);
						expect([Math.round(box.left - frame.left), Math.round(frame.right - box.right)]).toEqual([1, 1]);
					}
					else expect(Math.round(box.width)).toBeGreaterThan(500);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
					const { kw, str } = await page.raw.evaluate(() => ({ kw: getComputedStyle(document.querySelector('.t-codeblock .t-sx-kw')!).color, str: getComputedStyle(document.querySelector('.t-codeblock .t-sx-str')!).color }));
					expect(kw).not.toBe(str);
					expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe(theme);
				} finally {
					await page.close();
				}
			});
		});
	}
}

for (const theme of behaviorThemes) {
	describe(`the code of an example in the manual, at the size of its text on the phone (${theme})`, () => {
		it('shows the code of Hierarchies of Buttons no bigger than the text of the page: the size of the code of the manual, which the phone never enlarges', async () => {
			const page = await openManual('components/buttons', { theme, width: 390, height: 844, touch: true });
			try {
				const hierarchies = demo(page, 'hierarchies');
				await hierarchies.getByRole('button', { name: 'Ver código' }).tap();
				const size = (selector: string) => page.raw.locator(selector).first().evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
				const code = await size('[data-demo="hierarchies"] .t-codeblock .ln');
				expect(code).toBeLessThanOrEqual(await size('[data-description]'));
				expect(code).toBe(await size('[data-import] code'));
				// Its lines are wider than the screen, the case in which Safari of the iPhone enlarges small text
				expect(await hierarchies.locator('pre').evaluate((pre) => pre.scrollWidth > pre.clientWidth)).toBe(true);
				expect(await page.textSizeAdjust('[data-demo="hierarchies"] pre', '.t-codeblock')).toEqual({ '-webkit-text-size-adjust': '100%', 'text-size-adjust': '100%' });
			} finally {
				await page.close();
			}
		});
	});
}

/** How the code toggle of an example and its bar are drawn: where they are, and what the button shows at rest. */
const toggleOf = (page: FixturePage, id: string) =>
	demo(page, id)
		.locator('[data-bar]')
		.evaluate((bar) => {
			const button = bar.querySelector('button')!;
			// Its colours change in a transition: what is read is where it ends
			for (const animation of button.getAnimations()) animation.finish();
			const frame = bar.getBoundingClientRect();
			const box = button.getBoundingClientRect();
			const icon = button.querySelector('svg')!.getBoundingClientRect();
			const label = document.createRange();
			label.selectNodeContents(button);
			label.setStartAfter(button.querySelector('svg')!);
			const text = label.getBoundingClientRect();
			const style = getComputedStyle(button);
			const round = (value: number) => Math.round(value * 10) / 10;
			return {
				bar: round(frame.height),
				button: [round(box.left - frame.left), round(box.top - frame.top), round(box.height)],
				icon: [round(icon.left - frame.left), round(icon.top - frame.top)],
				label: [round(text.left - frame.left), round(text.top - frame.top), round(text.height)],
				look: { background: style.backgroundColor, border: style.borderColor, color: style.color, outline: style.outlineStyle, padding: style.padding, radius: style.borderRadius }
			};
		});

for (const theme of behaviorThemes) {
	for (const [name, size] of [['a phone', { width: 390, height: 844, touch: true }], ['a desktop', { width: 1440, height: 900 }]] as const) {
		const phone = name === 'a phone';
		describe(`the code toggle of an example in the manual, on ${name} (${theme})`, () => {
			it('keeps the button and its bar where they were and as they looked when it opens the code of an example of Link, and when it closes it', async () => {
				const page = await openManual('components/link', { theme, ...size });
				try {
					const link = demo(page, 'in-a-long-text');
					const rest = async () => {
						// Not pressed: on a desktop the mouse leaves it; on the phone the finger already left
						if (!phone) await page.raw.mouse.move(0, 0);
						await page.raw.waitForFunction(() => !document.querySelector('[data-demo="in-a-long-text"] [data-bar] button[aria-expanded]:active'), undefined, { timeout: 3000 });
						return toggleOf(page, 'in-a-long-text');
					};
					await link.getByRole('button', { name: 'Ver código' }).scrollIntoViewIfNeeded();
					const closed = await rest();
					expect(closed.look.background).toBe('rgba(0, 0, 0, 0)');
					const button = link.getByRole('button', { name: 'Ver código' });
					await (phone ? button.tap() : button.click());
					await link.locator('.t-codeblock').waitFor();
					expect(await link.getByRole('button', { name: 'Ocultar código' }).getAttribute('aria-expanded')).toBe('true');
					expect(await rest()).toEqual(closed);
					const again = link.getByRole('button', { name: 'Ocultar código' });
					await (phone ? again.tap() : again.click());
					expect(await link.locator('.t-codeblock').count()).toBe(0);
					expect(await rest()).toEqual(closed);
				} finally {
					await page.close();
				}
			});

			if (!phone)
				it('still lights the toggle under the mouse and still rings it for the keyboard, open as closed', async () => {
					const page = await openManual('components/link', { theme, ...size });
					try {
						const link = demo(page, 'in-a-long-text');
						const button = link.locator('[data-bar] button[aria-expanded]');
						await button.scrollIntoViewIfNeeded();
						await button.hover();
						const hovered = await toggleOf(page, 'in-a-long-text');
						expect(hovered.look.background).not.toBe('rgba(0, 0, 0, 0)');
						await button.click();
						expect(await button.getAttribute('aria-expanded')).toBe('true');
						expect((await toggleOf(page, 'in-a-long-text')).look).toEqual(hovered.look);
						await page.raw.mouse.move(0, 0);
						await button.focus();
						await page.raw.keyboard.press('Enter');
						expect(await button.getAttribute('aria-expanded')).toBe('false');
						await page.raw.keyboard.press('Enter');
						expect(await button.getAttribute('aria-expanded')).toBe('true');
						expect(await button.evaluate((node) => node.matches(':focus-visible'))).toBe(true);
						expect((await toggleOf(page, 'in-a-long-text')).look.outline).toBe('solid');
					} finally {
						await page.close();
					}
				});
		});
	}
}
