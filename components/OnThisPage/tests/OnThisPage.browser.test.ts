import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, behaviorThemes } from '../../../tests/repo/browser/harness';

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

		it('goes to the section before or after with a tap on an arrow beside a rail, leaves its heading under the bar and disables the arrow that leads nowhere', async () => {
			const page = await open({ reducedMotion: true, props: { bar: '1', rail: '1' } });
			try {
				const previous = page.raw.getByRole('button', { name: 'Sección anterior' });
				const next = page.raw.getByRole('button', { name: 'Sección siguiente' });
				expect([await previous.isDisabled(), await next.isDisabled()]).toEqual([true, false]);
				for (const [id, title] of [['uno-a', 'Uno A'], ['dos', 'Dos'], ['tres', 'Tres'], ['cuatro', 'Cuatro']]) {
					await next.tap();
					await page.raw.waitForFunction((expected) => document.querySelector('.t-tocbar b')?.textContent === expected, title);
					// The last section is too short to reach its place: the page stops at its end
					if (id !== 'cuatro') await page.raw.waitForFunction((one) => Math.abs(document.getElementById(one)!.getBoundingClientRect().top - 144) < 1, id);
				}
				expect([await previous.isDisabled(), await next.isDisabled()]).toEqual([false, true]);
				await previous.tap();
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('tres')!.getBoundingClientRect().top - 144) < 1);
				expect((await named(page))[0]).toBe('Tres');
				for (const arrow of [previous, next]) {
					const box = (await arrow.boundingBox())!;
					expect([box.width, box.height]).toEqual([44, 44]);
				}
			} finally {
				await page.close();
			}
		});

		it('opens the sections in a sheet with a tap anywhere on the bar, its segments too, and goes to the section chosen in it', async () => {
			const page = await open({ reducedMotion: true });
			try {
				expect(await page.raw.locator('.t-tocbar button').count()).toBe(1);
				const segs = await page.rect('.t-tocbar-segs');
				await page.raw.touchscreen.tap(segs.left + segs.width / 2, segs.top + segs.height / 2);
				await page.raw.waitForSelector('.t-sheet nav.t-toc--sheet a');
				const links = await page.raw.$$eval('.t-sheet nav a', (nodes) => nodes.map((node) => [node.textContent, node.getAttribute('aria-current')]));
				expect(links).toEqual([['Uno', 'true'], ['Uno A', null], ['Dos', null], ['Tres', null], ['Cuatro', null]]);
				await page.raw.locator('.t-sheet nav a', { hasText: 'Tres' }).tap();
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				// The heading lands under the top bar and the bar of the sections, both stuck
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('tres')!.getBoundingClientRect().top - 144) < 1);
				expect(await named(page)).toEqual(['Tres', '4 de 5']);
			} finally {
				await page.close();
			}
		});

		it('closes the sheet with Escape and gives the focus back to the bar', async () => {
			const page = await openFixture('OnThisPageFixture', { ...phone, theme, reducedMotion: true, props: { bar: '1' } });
			try {
				await page.raw.locator('.t-tocbar-name').click();
				await page.raw.waitForSelector('.t-sheet nav a');
				await page.raw.keyboard.press('Escape');
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				expect(await page.raw.evaluate(() => document.activeElement?.classList.contains('t-tocbar-name'))).toBe(true);
			} finally {
				await page.close();
			}
		});

		for (const beside of ['', '1']) {
			it(`says the crumbs of the page before the position once its title is under the top bar, and only the position when it comes back${beside ? ', beside a rail' : ''}`, async () => {
				const page = await open({ props: { bar: '1', rail: beside, crumbs: '1' } });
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
		}

		it('brings the crumbs with no fade when the person asks for less motion, and names the sheet with them', async () => {
			const page = await open({ reducedMotion: true, props: { bar: '1', crumbs: '1' } });
			try {
				await scrollTo(page, (await page.rect('#titulo')).bottom);
				await page.raw.waitForFunction(() => document.querySelector('.t-tocbar small')?.textContent === 'Foundations / Radius · 1 de 5');
				expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-tocbar small > span')!).animationName)).toBe('none');
				await page.raw.locator('.t-tocbar-name').tap();
				await page.raw.waitForSelector('.t-sheet nav a');
				expect(await page.raw.textContent('.t-sheet-head span')).toBe('Foundations / Radius');
			} finally {
				await page.close();
			}
		});

		it('says only the section chosen while the page is on its way to it, forward and back', async () => {
			const page = await open({ props: { bar: '1', rail: '1' } });
			try {
				/** Every name the bar says from now until the heading of `id` is in its place and the scroll has had time to be answered. */
				const heard = async (button: string, id: string) => {
					await page.raw.evaluate(() => {
						const said: string[] = [];
						(window as unknown as { said: string[] }).said = said;
						new MutationObserver(() => {
							const name = document.querySelector('.t-tocbar b')!.textContent!;
							if (said.at(-1) !== name) said.push(name);
						}).observe(document.querySelector('.t-tocbar')!, { subtree: true, childList: true, characterData: true });
					});
					await page.raw.getByRole('button', { name: button }).tap();
					await page.raw.waitForFunction((one) => Math.abs(document.getElementById(one)!.getBoundingClientRect().top - 144) < 1, id);
					await page.raw.evaluate(() => new Promise((done) => setTimeout(done, 150)));
					return page.raw.evaluate(() => (window as unknown as { said: string[] }).said);
				};
				expect(await heard('Sección siguiente', 'uno-a')).toEqual(['Uno A']);
				expect(await heard('Sección siguiente', 'dos')).toEqual(['Dos']);
				expect(await heard('Sección anterior', 'uno-a')).toEqual(['Uno A']);
				// Once there, the scroll of the person moves the bar again
				await scrollTo(page, await sectionY(page, 'tres', 144));
				await page.raw.waitForFunction(() => document.querySelector('.t-tocbar b')?.textContent === 'Tres');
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
				// A long name takes a second line, whole, and the bar keeps its height
				const long = await page.raw.evaluate(() => {
					const name = document.querySelector('.t-tocbar-name b')!;
					// The room the name has on a narrow phone once the bar has its arrows
					(name.closest('.t-tocbar-name') as HTMLElement).style.maxWidth = '180px';
					name.textContent = 'With a tab bar · at the top';
					return { lines: Math.round(name.getBoundingClientRect().height / 20), cut: name.scrollWidth > name.clientWidth && name.clientWidth > 0 };
				});
				expect(long).toEqual({ lines: 2, cut: false });
				expect((await page.rect('.t-tocbar-line')).height).toBe(56);
			} finally {
				await page.close();
			}
		});
	});

	describe(`On this page over sections that scroll inside their own box (${theme})`, () => {
		const open = () => openFixture('OnThisPageFixture', { ...phone, theme, reducedMotion: true, props: { boxed: '1' } });
		const name = (page: FixturePage) => page.evaluate<string>(`document.querySelector('.t-tocbar b').textContent`);
		/** How far under the top of the box a heading starts. */
		const inBox = (page: FixturePage, id: string) => page.evaluate<number>(`Math.round(document.getElementById('${id}').getBoundingClientRect().top - document.querySelector('[data-box]').getBoundingClientRect().top)`);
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

		it('takes the box to the section that is chosen and leaves the page where it was', async () => {
			const page = await open();
			try {
				await page.raw.evaluate(() => window.scrollTo({ top: 50, behavior: 'instant' }));
				await page.raw.getByRole('button', { name: 'Sección siguiente' }).tap();
				await says(page, 'Uno A');
				expect(await inBox(page, 'uno-a')).toBe(8);
				for (const title of ['Dos', 'Tres']) {
					await page.raw.getByRole('button', { name: 'Sección siguiente' }).tap();
					await says(page, title);
				}
				expect(await inBox(page, 'tres')).toBe(8);
				expect(await scrolled(page)).toBe(50);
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
				await scrollTo(page, await sectionY(page, 'tres', 60));
				expect(Math.round((await page.rect('nav.t-pills--follow')).top)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('marks the pill of the section that reaches the top and slides the row until it is whole in sight', async () => {
			const page = await openFixture('OnThisPageFixture', pills);
			try {
				expect((await pillsMarked(page)).titles).toEqual(['Destacados']);
				await scrollTo(page, await sectionY(page, 'cinco', 60));
				await page.raw.waitForFunction(() => document.querySelector('nav.t-pills--follow a.is-on')?.textContent === 'Sección cinco');
				await page.raw.waitForFunction(() => {
					const row = document.querySelector('nav.t-pills--follow')!.getBoundingClientRect();
					const on = document.querySelector('nav.t-pills--follow a.is-on')!.getBoundingClientRect();
					return on.left >= row.left - 0.5 && on.right <= row.right + 0.5;
				});
				expect(await pillsMarked(page)).toEqual({ titles: ['Sección cinco'], whole: true });
				// A section inside another one marks the pill of the one it is in
				await scrollTo(page, await sectionY(page, 'uno-a', 60));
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
				await scrollTo(page, await sectionY(page, 'cinco', 60));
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
				await page.raw.waitForFunction(() => Math.abs(document.getElementById('cuatro')!.getBoundingClientRect().top - 60) < 1);
				expect((await pillsMarked(page)).titles).toEqual(['Sección cuatro']);
				expect(new URL(page.raw.url()).hash).toBe('#cuatro');
				const row = await page.rect('nav.t-pills--follow');
				expect(Math.round(row.bottom)).toBe(60);
			} finally {
				await page.close();
			}
		});
	});
}
