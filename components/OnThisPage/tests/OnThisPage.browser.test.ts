import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

const wide = { width: 1440, height: 900 } as const;
const phone = { width: 390, height: 844, touch: true } as const;

/** The titles of the links marked as the section on screen. */
const marked = (page: FixturePage) => page.raw.$$eval('nav a[aria-current]', (links) => links.map((link) => link.textContent));
/** Where the page stands. A jump leaves a heading at its `scroll-margin-top`: 80 under the bar of a desktop, 144 under the bar and the row of a phone. */
const scrolled = (page: FixturePage) => page.evaluate<number>('window.scrollY');
const top = (page: FixturePage, id: string) => page.evaluate<number>(`document.getElementById('${id}').getBoundingClientRect().top`);
/** Moves the page the way a person's scroll does, without animation, and waits for the component to answer the scroll it causes. */
async function scrollTo(page: FixturePage, y: number) {
	await page.raw.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y);
}
/** A name that takes two lines in a phone of 320. */
const twoLines = 'Órdenes de compra y facturación electrónica de proveedores';
const sectionY = (page: FixturePage, id: string, margin = 80) => page.evaluate<number>(`document.getElementById('${id}').getBoundingClientRect().top + window.scrollY - ${margin}`);

for (const theme of behaviorThemes) {
	describe(`On this page on a desktop (${theme})`, () => {
		it('marks the first section when the page opens, and only one', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme });
			try {
				expect(await marked(page)).toEqual(['Uno']);
				expect(await page.raw.$$eval('nav a', (links) => links.map((link) => link.textContent))).toEqual(['Uno', 'Uno A', 'Dos', 'Tres', 'Cuatro']);
				expect(await page.raw.textContent('nav .t-toc-h')).toBe('En esta página');
				expect(await page.raw.$$eval('nav a.t-toc-sub', (links) => links.map((link) => link.textContent))).toEqual(['Uno A']);
			} finally {
				await page.close();
			}
		});

		it('marks the section that is on screen as the page goes down and as it goes back up, sub-sections included', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme });
			try {
				for (const [id, title] of [['dos', 'Dos'], ['uno-a', 'Uno A'], ['tres', 'Tres'], ['uno', 'Uno']] as const) {
					await scrollTo(page, await sectionY(page, id));
					await page.raw.waitForFunction((expected) => [...document.querySelectorAll('nav a[aria-current]')].map((link) => link.textContent).join() === expected, title);
					expect(await marked(page)).toEqual([title]);
				}
			} finally {
				await page.close();
			}
		});

		it('keeps the previous section while the next one has not reached the top', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme });
			try {
				await scrollTo(page, (await sectionY(page, 'dos')) - 30);
				await page.raw.waitForFunction(() => document.querySelector('nav a[aria-current]')?.textContent === 'Uno A');
				expect(await marked(page)).toEqual(['Uno A']);
			} finally {
				await page.close();
			}
		});

		it('marks the last section at the end of the page, though it is too short to reach the top', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme });
			try {
				await scrollTo(page, 100000);
				await page.raw.waitForFunction(() => document.querySelector('nav a[aria-current]')?.textContent === 'Cuatro');
				expect(await top(page, 'cuatro')).toBeGreaterThan(80);
				expect(await marked(page)).toEqual(['Cuatro']);
			} finally {
				await page.close();
			}
		});

		it('takes the page to the section that is chosen, leaves its heading under the bar and marks it, with the address keeping it', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme });
			try {
				await page.raw.locator('nav a', { hasText: 'Tres' }).click();
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('tres')!.getBoundingClientRect().top - 80) < 1);
				expect(await marked(page)).toEqual(['Tres']);
				expect(new URL(page.raw.url()).hash).toBe('#tres');
				await page.raw.locator('nav a', { hasText: 'Uno A' }).click();
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('uno-a')!.getBoundingClientRect().top - 80) < 1);
				expect(await marked(page)).toEqual(['Uno A']);
			} finally {
				await page.close();
			}
		});

		it('moves in a smooth scroll that has not arrived when the click returns', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme });
			try {
				const at = await page.raw.evaluate(() => {
					(document.querySelector('nav a[href="#cuatro"]') as HTMLElement).click();
					return window.scrollY;
				});
				expect(at).toBe(0);
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('cuatro')!.getBoundingClientRect().top - 80) < 1 || window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1);
				expect(await scrolled(page)).toBeGreaterThan(0);
			} finally {
				await page.close();
			}
		});

		it('does not animate the jump with reduced motion: the page is already there when the click returns', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme, reducedMotion: true });
			try {
				const target = await sectionY(page, 'dos');
				const at = await page.raw.evaluate(() => {
					(document.querySelector('nav a[href="#dos"]') as HTMLElement).click();
					return window.scrollY;
				});
				expect(Math.abs(at - target)).toBeLessThan(1);
			} finally {
				await page.close();
			}
		});

		it('opens the page at the section the address names when the headings and the list arrive after the page opened', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, theme, props: { late: '1' } });
			try {
				await page.raw.goto(`${page.raw.url().replace(/#.*/, '')}#tres`);
				await page.raw.reload();
				await page.raw.waitForFunction(() => Math.abs((document.getElementById('tres')?.getBoundingClientRect().top ?? 1e9) - 80) < 1);
				await page.raw.waitForFunction(() => document.querySelector('nav a[aria-current]')?.textContent === 'Tres');
				expect(await marked(page)).toEqual(['Tres']);
			} finally {
				await page.close();
			}
		});
	});

	describe(`On this page as a bar with progress on a phone (${theme})`, () => {
		const open = (extra: Record<string, unknown> = {}) => openFixture('OnThisPageFixture', { ...phone, theme, props: { bar: '1' }, ...extra });
		const named = (page: FixturePage) => page.evaluate<string[]>(`[...document.querySelectorAll('.t-tocbar-name b, .t-tocbar-name small')].map((one) => one.textContent)`);
		const filled = (page: FixturePage) => page.evaluate<number>(`document.querySelectorAll('.t-tocbar-segs i.is-on').length`);

		it('says the section on screen, its position and the progress, and follows the scroll of the page', async () => {
			const page = await open();
			try {
				expect(await named(page)).toEqual(['Uno', '1 de 5']);
				expect(await filled(page)).toBe(1);
				await scrollTo(page, await sectionY(page, 'tres', 144));
				await page.raw.waitForFunction(() => document.querySelector('.t-tocbar b')?.textContent === 'Tres');
				expect(await named(page)).toEqual(['Tres', '4 de 5']);
				expect(await filled(page)).toBe(4);
			} finally {
				await page.close();
			}
		});

		it('opens nothing with a tap anywhere on the bar, its segments too, and the page stays where it was', async () => {
			const page = await open({ reducedMotion: true });
			try {
				expect(await page.raw.locator('.t-tocbar button, .t-tocbar a').count()).toBe(0);
				const before = await page.raw.evaluate(() => window.scrollY);
				for (const part of ['.t-tocbar-name', '.t-tocbar-segs']) {
					const box = await page.rect(part);
					await page.raw.touchscreen.tap(box.left + box.width / 2, box.top + box.height / 2);
				}
				await page.raw.evaluate(() => new Promise((done) => setTimeout(done, 300)));
				expect(await page.raw.locator('.t-sheet').count()).toBe(0);
				expect(await page.raw.evaluate(() => window.scrollY)).toBe(before);
			} finally {
				await page.close();
			}
		});

		it('says the crumbs of the page before the position once its title is under the top bar, and only the position when it comes back', async () => {
			const page = await open({ props: { bar: '1', crumbs: '1' } });
			try {
				const line = () => page.evaluate<string>(`document.querySelector('.t-tocbar small').textContent`);
				expect(await line()).toBe('1 de 5');
				const title = await page.rect('#titulo');
				// The title is half under the top bar: still in sight
				await scrollTo(page, title.top - 64 + title.height / 2);
				await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
				expect(await line()).toBe('1 de 5');
				await scrollTo(page, title.bottom - 64 + 1);
				await page.raw.waitForFunction(() => document.querySelector('.t-tocbar small')?.textContent === 'Foundations / Radius · 1 de 5');
				// The crumbs fade in, in the time of the base motion
				const fade = await page.raw.evaluate(() => {
					const where = document.querySelector('.t-tocbar small > span')!;
					const style = getComputedStyle(where);
					const ms = (time: string) => parseFloat(time) * (time.trim().endsWith('ms') ? 1 : 1000);
					return [style.animationName !== 'none', ms(style.animationDuration) === ms(getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--motion-base'))];
				});
				expect(fade).toEqual([true, true]);
				await scrollTo(page, 0);
				await page.raw.waitForFunction(() => document.querySelector('.t-tocbar small')?.textContent === '1 de 5');
			} finally {
				await page.close();
			}
		});

		it('brings the crumbs with no fade when the person asks for less motion', async () => {
			const page = await open({ reducedMotion: true, props: { bar: '1', crumbs: '1' } });
			try {
				await scrollTo(page, (await page.rect('#titulo')).bottom);
				await page.raw.waitForFunction(() => document.querySelector('.t-tocbar small')?.textContent === 'Foundations / Radius · 1 de 5');
				expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-tocbar small > span')!).animationName)).toBe('none');
			} finally {
				await page.close();
			}
		});

		it('is a line of 56 and its segments of 3, filled with the accent, inside the width of 320', async () => {
			const page = await openFixture('OnThisPageFixture', { width: 320, height: 640, touch: true, theme, props: { bar: '1' } });
			try {
				expect((await page.rect('.t-tocbar-line')).height).toBe(56);
				expect((await page.rect('.t-tocbar-segs i')).height).toBe(3);
				const colors = await page.raw.evaluate(() => {
					const paint = (variable: string) => {
						const probe = document.createElement('i');
						probe.style.backgroundColor = `var(${variable})`;
						document.querySelector('.telar')!.append(probe);
						const color = getComputedStyle(probe).backgroundColor;
						probe.remove();
						return color;
					};
					const of = (selector: string) => getComputedStyle(document.querySelector(selector)!).backgroundColor;
					return { on: of('.t-tocbar-segs i.is-on'), off: of('.t-tocbar-segs i:not(.is-on)'), bar: of('.t-tocbar'), accent: paint('--accent'), line: paint('--line'), surface: paint('--surface') };
				});
				expect([colors.on, colors.off, colors.bar]).toEqual([colors.accent, colors.line, colors.surface]);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('grows with a name of two lines at 320, whole and with room over it and under its position', async () => {
			const page = await openFixture('OnThisPageFixture', { width: 320, height: 640, touch: true, theme, reducedMotion: true, props: { bar: '1', route: 'Componentes|Página actual', named: twoLines } });
			try {
				await scrollTo(page, await sectionY(page, 'dos', 144));
				await page.raw.waitForFunction((title) => document.querySelector('.t-tocbar b')?.textContent === title, twoLines);
				const [bar, name, place, segments] = [await page.rect('.t-tocbar'), await page.rect('.t-tocbar b'), await page.rect('.t-tocbar small'), await page.rect('.t-tocbar-segs i')];
				expect([name.height, place.height]).toEqual([44, 18]);
				expect(await page.raw.locator('.t-tocbar b').evaluate((one) => one.scrollWidth <= one.clientWidth)).toBe(true);
				// As much room as a name of one line keeps in a bar of 56
				expect(name.top - bar.top).toBeGreaterThanOrEqual(4);
				expect(place.top).toBeGreaterThanOrEqual(name.bottom);
				expect(segments.top - place.bottom).toBeGreaterThanOrEqual(4);
			} finally {
				await page.close();
			}
		});

		it('changes the section once each way where the bar grows with its name, with no going back and forth', async () => {
			const page = await openFixture('OnThisPageFixture', { width: 320, height: 640, touch: true, theme, reducedMotion: true, props: { bar: '1', named: twoLines } });
			try {
				// A browser that keeps what is read in its place when something over it grows hides it, and not every one does
				await page.raw.addStyleTag({ content: 'html{overflow-anchor:none}' });
				const walk = (from: number, by: number) => page.raw.evaluate(async ([from, by]) => {
					const frame = () => new Promise((done) => requestAnimationFrame(done));
					window.scrollTo({ top: from, behavior: 'instant' });
					for (let i = 0; i < 3; i++) await frame();
					const seen = [document.querySelector('.t-tocbar b')!.textContent];
					for (let i = 0; i < 40; i++) {
						window.scrollBy({ top: by, behavior: 'instant' });
						await frame();
						await frame();
						const now = document.querySelector('.t-tocbar b')!.textContent;
						if (now !== seen.at(-1)) seen.push(now);
					}
					return seen;
				}, [from, by]);
				const dos = await sectionY(page, 'dos', 144);
				expect(await walk(dos - 30, 2)).toEqual(['Uno A', twoLines]);
				expect(await walk(dos + 45, -2)).toEqual([twoLines, 'Uno A']);
				const tres = await sectionY(page, 'tres', 144);
				expect(await walk(tres - 40, 2)).toEqual([twoLines, 'Tres']);
				expect(await walk(tres + 30, -2)).toEqual(['Tres', twoLines]);
			} finally {
				await page.close();
			}
		});
	});

	describe(`On this page and the levels of the route of its page (${theme})`, () => {
		const props = { bar: '1', route: 'Inicio|Foundations|Radius' };
		const passTitle = async (page: FixturePage) => {
			await scrollTo(page, (await page.rect('#titulo')).bottom);
			await page.raw.waitForSelector('.t-tocbar .t-crumbs', { state: 'attached' });
		};
		/** What is seen of the second line, and what a screen reader hears of it. */
		const shown = (page: FixturePage) => page.raw.evaluate(() => (document.querySelector('.t-tocbar-where') as HTMLElement).innerText.replace(/\s+/g, ' ').trim());

		it('says them as links beside the position on a wide screen, in a bar as high as always', async () => {
			const page = await openFixture('OnThisPageFixture', { ...wide, touch: false, theme, reducedMotion: true, props });
			try {
				const tall = (await page.rect('.t-tocbar')).height;
				await passTitle(page);
				expect(await page.raw.locator('.t-tocbar a').evaluateAll((all) => all.map((one) => [one.textContent, one.getAttribute('href')]))).toEqual([['Inicio', '#nivel-0'], ['Foundations', '#nivel-1']]);
				expect(await page.raw.locator('.t-crumbs').isVisible()).toBe(true);
				expect(await page.raw.locator('.t-tocbar small > span').isVisible()).toBe(false);
				expect((await page.rect('.t-tocbar')).height).toBe(tall);
				expect((await page.rect('.t-tocbar-line')).height).toBe(56);
				expect(await page.style('.t-tocbar .t-crumbs', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '13px', lineHeight: '18px' });
				// In one line with the position, and 44 to touch each level
				const [level, place] = [await page.rect('.t-tocbar .t-crumbs [aria-current]'), await page.rect('.t-tocbar small')];
				expect(Math.abs((level.top + level.bottom) / 2 - (place.top + place.bottom) / 2)).toBeLessThan(1);
				expect(place.left).toBeGreaterThanOrEqual(level.right);
				const reach = await page.raw.locator('.t-tocbar a').first().evaluate((link) => {
					const { left, width, top, bottom } = link.getBoundingClientRect();
					const hit = (y: number) => document.elementFromPoint(left + width / 2, y) === link;
					let [from, to] = [Math.round(top), Math.round(bottom) - 1];
					while (hit(from - 1)) from--;
					while (hit(to + 1)) to++;
					return to - from + 1;
				});
				expect(reach).toBeGreaterThanOrEqual(43);
			} finally {
				await page.close();
			}
		});

		it('says them as text on a phone, with no link to see or to reach', async () => {
			const page = await openFixture('OnThisPageFixture', { ...phone, theme, reducedMotion: true, props });
			try {
				await passTitle(page);
				expect(await shown(page)).toBe('Inicio / Foundations / Radius · 1 de 5');
				expect(await page.raw.locator('.t-tocbar .t-crumbs').isVisible()).toBe(false);
				expect((await page.rect('.t-tocbar-line')).height).toBe(56);
				await scrollTo(page, 0);
				await page.raw.waitForFunction(() => document.querySelector('.t-tocbar small')?.textContent === '1 de 5');
			} finally {
				await page.close();
			}
		});

		it('brings the levels with the fade of the base motion, and with none for whoever asks for less', async () => {
			for (const reducedMotion of [false, true]) {
				const page = await openFixture('OnThisPageFixture', { ...wide, theme, reducedMotion, props });
				try {
					await passTitle(page);
					expect((await page.style('.t-tocbar .t-crumbs', ['animationName'])).animationName !== 'none').toBe(!reducedMotion);
				} finally {
					await page.close();
				}
			}
		});

		it.each([['down', 'Inicio|Foundations|Radius|Tarjetas'], ['up', 'Inicio|Foundations']])('changes the levels in the bar at once, as its section and its position, with nothing one over the other, going %s', async (_, next) => {
			const page = await openFixture('OnThisPageFixture', { ...wide, touch: false, theme, props });
			try {
				await passTitle(page);
				await page.raw.evaluate(() => Promise.all(document.getAnimations().map((one) => one.finished)));
				const tall = (await page.rect('.t-tocbar')).height;
				await page.raw.evaluate(async (next) => {
					(window as unknown as { __route: (next: string) => void }).__route(next);
					await new Promise<void>((done) => queueMicrotask(done));
					await new Promise<void>((done) => queueMicrotask(done));
					for (const one of document.getAnimations()) one.pause();
				}, next);
				for (const time of [0, 75, 260]) {
					const over = await page.raw.evaluate((time) => {
						for (const one of document.getAnimations()) one.currentTime = time;
						const seen = [...document.querySelectorAll('.t-tocbar .t-crumbs li a, .t-tocbar .t-crumbs-sep, .t-tocbar [aria-current="page"], .t-tocbar .t-crumbs-gone, .t-tocbar small')]
							.map((node) => {
								let opacity = 1;
								for (let one: Element | null = node; one && !one.matches('.t-tocbar'); one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
								const { left, right } = node.getBoundingClientRect();
								return { text: node.textContent, left, right, opacity };
							})
							.filter((one) => one.opacity > 0.001);
						return seen.flatMap((a, i) => seen.slice(i + 1).filter((b) => a.left < b.right - 0.5 && b.left < a.right - 0.5).map((b) => `${a.text} over ${b.text}`));
					}, time);
					expect(over, `${time}`).toEqual([]);
					expect((await page.rect('.t-tocbar')).height, `${time}`).toBe(tall);
				}
				expect(await page.raw.evaluate(() => [document.getAnimations().length, document.querySelectorAll('.t-crumbs-gone').length])).toEqual([0, 0]);
				expect(await page.raw.locator('.t-tocbar .t-crumbs li').evaluateAll((all) => all.map((one) => one.querySelector('a, [aria-current]')!.textContent).join('|'))).toBe(next);
			} finally {
				await page.close();
			}
		});

		it('cuts only the page when the route does not fit, and keeps the position whole', async () => {
			const long = 'Restauración del mural de la fachada norte del mercado de la ciudad';
			const page = await openFixture('OnThisPageFixture', { width: 1024, height: 800, theme, reducedMotion: true, props: { bar: '1', route: `Inicio|${long}|${long}|${long}` } });
			try {
				await passTitle(page);
				const cut = await page.raw.evaluate(() => [...document.querySelectorAll('.t-tocbar .t-crumbs a, .t-tocbar .t-crumbs [aria-current]>span')].map((one) => one.scrollWidth > one.clientWidth && getComputedStyle(one).overflow === 'hidden'));
				expect(cut).toEqual([false, false, false, true]);
				const [place, bar] = [await page.rect('.t-tocbar small'), await page.rect('.t-tocbar')];
				expect(place.right).toBeLessThanOrEqual(bar.right);
				expect(place.height).toBe(18);
			} finally {
				await page.close();
			}
		});
	});

	describe(`On this page over sections that scroll inside their own box (${theme})`, () => {
		const open = () => openFixture('OnThisPageFixture', { ...phone, theme, reducedMotion: true, props: { boxed: '1' } });
		const name = (page: FixturePage) => page.evaluate<string>(`document.querySelector('.t-tocbar b').textContent`);
		const says = (page: FixturePage, title: string) => page.raw.waitForFunction((expected) => document.querySelector('.t-tocbar b')?.textContent === expected, title);

		it('says the section on screen in the box as the box goes down, to its end, and back up', async () => {
			const page = await open();
			try {
				expect(await name(page)).toBe('Uno');
				for (const [top, title] of [[900, 'Dos'], [100000, 'Cuatro'], [0, 'Uno']] as const) {
					await page.raw.evaluate((to) => document.querySelector('[data-box]')!.scrollTo({ top: to, behavior: 'instant' }), top);
					await says(page, title);
				}
			} finally {
				await page.close();
			}
		});

	});

	describe(`On this page on a phone (${theme})`, () => {
		it('is a row that says the section on screen, and the list waits closed', async () => {
			const page = await openFixture('OnThisPageFixture', { ...phone, theme, props: { compact: '1' } });
			try {
				expect(await page.raw.locator('nav').count()).toBe(0);
				expect((await page.raw.textContent('.t-tocrow'))?.trim()).toBe('En esta páginaUno');
				expect(await page.raw.getAttribute('.t-tocrow', 'aria-haspopup')).toBe('dialog');
				expect((await page.rect('.t-tocrow')).height).toBe(56);
				await scrollTo(page, await sectionY(page, 'dos', 144));
				await page.raw.waitForFunction(() => document.querySelector('.t-tocrow b')?.textContent === 'Dos');
			} finally {
				await page.close();
			}
		});

		it('opens a sheet with the sections and the current one marked when the row is tapped', async () => {
			const page = await openFixture('OnThisPageFixture', { ...phone, theme, props: { compact: '1' } });
			try {
				await scrollTo(page, await sectionY(page, 'tres', 144));
				await page.raw.waitForFunction(() => document.querySelector('.t-tocrow b')?.textContent === 'Tres');
				await page.raw.locator('.t-tocrow').tap();
				await page.raw.waitForSelector('.t-sheet nav.t-toc--sheet');
				expect(await page.raw.textContent('.t-sheet-head h4')).toBe('En esta página');
				expect(await page.raw.$$eval('.t-sheet nav a', (links) => links.map((link) => link.textContent))).toEqual(['Uno', 'Uno A', 'Dos', 'Tres', 'Cuatro']);
				expect(await page.raw.$$eval('.t-sheet nav a[aria-current]', (links) => links.map((link) => link.textContent))).toEqual(['Tres']);
				expect(await page.raw.$$eval('.t-sheet nav a', (links) => links.map((link) => Math.round(link.getBoundingClientRect().height)))).toEqual([46, 46, 46, 46, 46]);
			} finally {
				await page.close();
			}
		});

		it('closes the sheet with Escape and gives the focus back to the row', async () => {
			const page = await openFixture('OnThisPageFixture', { ...phone, theme, props: { compact: '1' } });
			try {
				await page.raw.locator('.t-tocrow').tap();
				await page.raw.waitForFunction(() => document.querySelector('.t-sheet') !== null && document.getAnimations().length === 0);
				await page.raw.keyboard.press('Escape');
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				await page.raw.waitForFunction(() => document.activeElement?.matches('.t-tocrow'));
			} finally {
				await page.close();
			}
		});

		it('closes the sheet and takes the page to the section that is tapped', async () => {
			const page = await openFixture('OnThisPageFixture', { ...phone, theme, props: { compact: '1' }, reducedMotion: true });
			try {
				await page.raw.locator('.t-tocrow').tap();
				await page.raw.waitForSelector('.t-sheet nav');
				await page.raw.locator('.t-sheet nav a', { hasText: 'Dos' }).tap();
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('dos')!.getBoundingClientRect().top - 144) < 1);
				expect((await page.raw.textContent('.t-tocrow'))?.trim()).toBe('En esta páginaDos');
				expect(new URL(page.raw.url()).hash).toBe('#dos');
			} finally {
				await page.close();
			}
		});
	});
}

describe('where the row of On this page opens its list', () => {
	const open = async (width: number) => {
		const page = await openFixture('OnThisPageFixture', { width, height: 800, props: { compact: '1' }, reducedMotion: true });
		await page.raw.click('.t-tocrow');
		await page.raw.locator('[role="dialog"] nav.t-toc--sheet').waitFor();
		await page.settled();
		return page;
	};
	const drawn = (page: FixturePage) => page.raw.evaluate(() => [document.querySelectorAll('.t-sheet').length, document.querySelectorAll('.t-dialog').length]);

	it.each([390, 599])('is a sheet at %s', async (width) => {
		const page = await open(width);
		try {
			expect(await drawn(page)).toEqual([1, 0]);
		} finally {
			await page.close();
		}
	});

	it.each([600, 800, 1280])('is a dialog at %s, with its title and the close over the sections and no foot', async (width) => {
		const page = await open(width);
		try {
			expect(await drawn(page)).toEqual([0, 1]);
			expect(await page.raw.textContent('.t-dialog-head h4')).toBe('En esta página');
			expect(await page.raw.locator('.t-dialog-foot').count()).toBe(0);
			expect(await page.raw.$$eval('.t-dialog nav a[aria-current]', (links) => links.map((link) => link.textContent))).toEqual(['Uno']);
			await page.raw.getByRole('button', { name: 'Cerrar' }).click();
			await page.raw.waitForSelector('.t-dialog', { state: 'detached' });
			await page.raw.waitForFunction(() => document.activeElement?.matches('.t-tocrow'));
		} finally {
			await page.close();
		}
	});

	it('closes the dialog and takes the page to the section that is chosen', async () => {
		const page = await open(1280);
		try {
			await page.raw.locator('.t-dialog nav a', { hasText: 'Dos' }).click();
			await page.raw.waitForSelector('.t-dialog', { state: 'detached' });
			await page.raw.waitForFunction(() => Math.abs(document.getElementById('dos')!.getBoundingClientRect().top - 144) < 1);
			expect(new URL(page.raw.url()).hash).toBe('#dos');
		} finally {
			await page.close();
		}
	});
});

for (const theme of behaviorThemes) {
	describe(`On this page as pills that follow the content on a phone (${theme})`, () => {
		const pills = { ...phone, theme, props: { pills: '1' } };
		/** The pills marked, and whether the marked one is whole in sight in the row. */
		const pillsMarked = (page: FixturePage) =>
			page.raw.locator('nav.t-pills--follow').evaluate((row) => {
				const box = row.getBoundingClientRect();
				const on = Array.from(row.querySelectorAll<HTMLElement>('a.t-pill.is-on[aria-current="true"]'));
				const one = on[0]?.getBoundingClientRect();
				return { titles: on.map((pill) => pill.textContent), whole: !!one && one.left >= box.left - 0.5 && one.right <= box.right + 0.5 };
			});

		it('is a row of links to the sections, one per section and none for a section inside another, stuck at the top of the page', async () => {
			const page = await openFixture('OnThisPageFixture', pills);
			try {
				expect(await page.raw.$$eval('nav.t-pills--scroll.t-pills--follow > a.t-pill', (all) => all.map((one) => [one.textContent, one.getAttribute('href')]))).toEqual([
					['Destacados', '#destacados'],
					['Sección uno', '#uno'],
					['Sección dos', '#dos'],
					['Sección tres', '#tres'],
					['Sección cuatro', '#cuatro'],
					['Sección cinco', '#cinco']
				]);
				expect(await page.raw.getAttribute('nav.t-pills--follow', 'aria-label')).toBe('En esta página');
				await scrollTo(page, await sectionY(page, 'tres', 56));
				expect(Math.round((await page.rect('nav.t-pills--follow')).top)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('marks the pill of the section that reaches the top and slides the row until it is whole in sight', async () => {
			const page = await openFixture('OnThisPageFixture', pills);
			try {
				expect((await pillsMarked(page)).titles).toEqual(['Destacados']);
				await scrollTo(page, await sectionY(page, 'cinco', 56));
				await page.raw.waitForFunction(() => document.querySelector('nav.t-pills--follow a.is-on')?.textContent === 'Sección cinco');
				await page.raw.waitForFunction(() => {
					const row = document.querySelector('nav.t-pills--follow')!.getBoundingClientRect();
					const on = document.querySelector('nav.t-pills--follow a.is-on')!.getBoundingClientRect();
					return on.left >= row.left - 0.5 && on.right <= row.right + 0.5;
				});
				expect(await pillsMarked(page)).toEqual({ titles: ['Sección cinco'], whole: true });
				// A section inside another one marks the pill of the one it is in
				await scrollTo(page, await sectionY(page, 'uno-a', 56));
				await page.raw.waitForFunction(() => document.querySelector('nav.t-pills--follow a.is-on')?.textContent === 'Sección uno');
			} finally {
				await page.close();
			}
		});

		/** Taps a pill and gathers every pill marked, frame by frame, until the page stands still. */
		const tapAndWatch = async (page: FixturePage, title: string) => {
			const seen = page.raw.evaluate(
				() =>
					new Promise<string[]>((done) => {
						const found: string[] = [];
						let [last, still] = [window.scrollY, 0];
						const look = () => {
							const on = document.querySelector('nav.t-pills--follow a.is-on')?.textContent ?? '';
							if (found.at(-1) !== on) found.push(on);
							still = window.scrollY === last ? still + 1 : 0;
							last = window.scrollY;
							if (still > 20 && found.length > 1) done(found);
							else requestAnimationFrame(look);
						};
						requestAnimationFrame(look);
					})
			);
			await page.raw.locator('nav.t-pills--follow a', { hasText: title }).tap();
			return seen;
		};

		it('keeps the tapped pill marked while the page goes to its section, through the sections on the way', async () => {
			const page = await openFixture('OnThisPageFixture', pills);
			try {
				expect(await tapAndWatch(page, 'Sección tres')).toEqual(['Destacados', 'Sección tres']);
				// The last section is too short to reach the top: it stays marked with the page at its end
				expect(await tapAndWatch(page, 'Sección cuatro')).toEqual(['Sección tres', 'Sección cuatro']);
			} finally {
				await page.close();
			}
		});

		it('does not slide the row while a finger is on it', async () => {
			const page = await openFixture('OnThisPageFixture', pills);
			try {
				await page.raw.locator('nav.t-pills--follow').evaluate((row) => row.dispatchEvent(new Event('touchstart', { bubbles: true })));
				await scrollTo(page, await sectionY(page, 'cinco', 56));
				await page.raw.waitForFunction(() => document.querySelector('nav.t-pills--follow a.is-on')?.textContent === 'Sección cinco');
				await page.raw.waitForTimeout(400);
				expect(await page.raw.locator('nav.t-pills--follow').evaluate((row) => row.scrollLeft)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('takes a box that scrolls on its own to the section of the pill that is tapped, just under the row that sticks to it', async () => {
			const page = await openFixture('OnThisPageFixture', { ...pills, props: { pills: '1', boxed: '1' }, reducedMotion: true });
			try {
				await page.raw.locator('nav.t-pills--follow a', { hasText: 'Sección tres' }).tap();
				const under = () => document.getElementById('tres')!.getBoundingClientRect().top - document.querySelector('nav.t-pills--follow')!.getBoundingClientRect().bottom;
				await page.raw.waitForFunction(`Math.abs((${under})()) < 1`);
				expect(Math.round((await page.rect('nav.t-pills--follow')).top)).toBe(Math.round((await page.rect('[data-box]')).top));
				expect((await pillsMarked(page)).titles).toEqual(['Sección tres']);
				expect(await page.evaluate(() => window.scrollY)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('takes the page to the section of the pill that is tapped, just under the row, and marks it', async () => {
			const page = await openFixture('OnThisPageFixture', { ...pills, reducedMotion: true });
			try {
				await page.raw.locator('nav.t-pills--follow a', { hasText: 'Sección cuatro' }).tap();
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('cuatro')!.getBoundingClientRect().top - 56) < 1);
				expect((await pillsMarked(page)).titles).toEqual(['Sección cuatro']);
				expect(new URL(page.raw.url()).hash).toBe('#cuatro');
				const row = await page.rect('nav.t-pills--follow');
				expect(Math.round(row.bottom)).toBe(56);
			} finally {
				await page.close();
			}
		});
	});
}
