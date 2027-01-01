import { existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, inject, it } from 'vitest';
import { atRest, closeHarness, currentEngine, nativeTouch, openFixture, still, openManual, serverCacheDir } from './harness';
import { during } from './during';
import { midway } from './midway';
import { allSent } from './sent';
import { startHarnessServer } from './server';

const repo = fileURLToPath(new URL('../../', import.meta.url));

afterAll(closeHarness);

describe('the real browser harness', () => {
	it('mounts a component with dist/tokens.css and styles/telar.css', async () => {
		const page = await openFixture('Probe');
		try {
			expect(await page.attribute('.telar', 'data-theme')).toBe('light');
			const style = await page.style('#probe-button', ['backgroundColor', 'minHeight', 'borderRadius']);
			expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
			expect(style.minHeight).toBe('48px');
			expect(await page.variable('.telar', '--accent')).not.toBe('');
		} finally {
			await page.close();
		}
	});

	it('mounts it in dark and light', async () => {
		const light = await openFixture('Probe', { theme: 'light' });
		const dark = await openFixture('Probe', { theme: 'dark' });
		try {
			expect(await dark.attribute('.telar', 'data-theme')).toBe('dark');
			const bg = async (page: typeof light) => (await page.style('.telar', ['backgroundColor'])).backgroundColor;
			expect(await bg(light)).not.toBe(await bg(dark));
		} finally {
			await light.close();
			await dark.close();
		}
	});

	it('mounts it in the mode that comes among its props', async () => {
		const page = await openFixture('Probe', { props: { theme: 'dark' } });
		try {
			expect(await page.attribute('.telar', 'data-theme')).toBe('dark');
			expect(await page.evaluate(`matchMedia('(prefers-color-scheme: dark)').matches`)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('opens at the width of a phone and of a desktop', async () => {
		const phone = await openFixture('Probe', { width: 360, height: 760 });
		const desktop = await openFixture('Probe', { width: 1024, height: 768 });
		try {
			expect(await phone.evaluate(() => window.innerWidth)).toBe(360);
			expect(await desktop.evaluate(() => window.innerWidth)).toBe(1024);
		} finally {
			await phone.close();
			await desktop.close();
		}
	});

	it('scrolls the page and measures where an element is on the screen', async () => {
		const page = await openFixture('Probe', { width: 360, height: 760 });
		try {
			const before = await page.rect('#marker');
			expect(before.top).toBeGreaterThan(760);
			await page.scrollTo(1000);
			expect(await page.evaluate(() => window.scrollY)).toBe(1000);
			const after = await page.rect('#marker');
			expect(after.top).toBeGreaterThanOrEqual(0);
			expect(after.bottom).toBeLessThanOrEqual(760);
			expect(after.top).toBeCloseTo(before.top - 1000, 0);
		} finally {
			await page.close();
		}
	});

	it('keeps the page busy every frame when asked, as a loaded machine does: it paints few frames, far apart', async () => {
		const page = await openFixture('Probe', { busy: 200 });
		try {
			const gaps = await page.raw.evaluate(async () => {
				const times: number[] = [];
				// The clock, and not the time the frame is given, which is the one of the screen: it can say up to a frame less than what went by
				for (let at = 0; at < 4; at++) times.push(await new Promise<number>((resolve) => requestAnimationFrame(() => resolve(performance.now()))));
				return times.slice(1).map((one, at) => one - times[at]);
			});
			for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(190);
		} finally {
			await page.close();
		}
	});

	it('settles when the state an event brings has come and its transition has ended, however busy the page is', async () => {
		const page = await openFixture('Probe', { busy: 150 });
		try {
			await page.raw.evaluate(() => {
				const probe = document.getElementById('probe-button')!;
				probe.style.transition = 'opacity 200ms';
				// The state comes two frames after its event, and its transition starts when it does
				requestAnimationFrame(() => requestAnimationFrame(() => (probe.style.opacity = '0.25')));
			});
			await page.settled();
			const seen = await page.raw.evaluate(() => [document.getAnimations().length, getComputedStyle(document.getElementById('probe-button')!).opacity]);
			expect(seen).toEqual([0, '0.25']);
		} finally {
			await page.close();
		}
	});

	it('is not at rest when the time of a movement is over and its end is not drawn yet', async () => {
		const page = await openFixture('Probe');
		try {
			const seen = await page.raw.evaluate<[boolean, string][]>(`(async () => {
				const atRest = ${atRest};
				const probe = document.getElementById('probe-button');
				const frame = () => new Promise((done) => requestAnimationFrame(done));
				const look = () => [atRest(), getComputedStyle(probe).opacity];
				probe.style.transition = 'opacity 200ms';
				probe.style.opacity = '0.25';
				await new Promise((done) => probe.addEventListener('transitionstart', done, { once: true }));
				await frame();
				// A machine that draws nothing until the movement should be over
				for (const until = performance.now() + 300; performance.now() < until; );
				await new Promise((done) => setTimeout(done));
				const late = look();
				await frame();
				await frame();
				return [late, look()];
			})()`);
			for (const [rest, opacity] of seen) expect(rest && opacity !== '0.25', `at rest at ${opacity}`).toBe(false);
			expect(seen[1]).toEqual([true, '0.25']);
		} finally {
			await page.close();
		}
	});

	it.each([0, 250])('is quiet once it has done all it had left, one timer after another, and waits for no long one (page busy %i ms)', async (busy) => {
		const page = await openFixture('Probe', { busy });
		try {
			await page.evaluate(() => {
				const { dataset } = document.body;
				setTimeout(() => (dataset.long = 'yes'), 30000); // fixed wait: one that lasts
				clearTimeout(setTimeout(() => (dataset.cleared = 'yes'), 900)); // fixed wait: one that never runs
				// fixed wait: what the wait under test has to wait for
				setTimeout(() => {
					dataset.first = 'yes';
					requestAnimationFrame(() => setTimeout((said: string) => (dataset.second = said), 400, 'yes')); // fixed wait: and one that comes from it
				}, 300);
			});
			await page.quiet();
			expect(await page.evaluate(() => ({ ...document.body.dataset }))).toEqual({ first: 'yes', second: 'yes' });
		} finally {
			await page.close();
		}
	});

	it('says what goes on in a page that is never quiet', async () => {
		const page = await openFixture('Probe');
		try {
			await page.evaluate(() => void setInterval(() => (document.body.dataset.at = String(performance.now())), 20));
			await expect(page.quiet(1000)).rejects.toThrow('the page is never quiet: it goes on changing');
		} finally {
			await page.close();
		}
	});

	it('stops the clock of a page, also when a slow machine lets it run for a while first', async () => {
		const page = await openFixture('Probe');
		const now = () => page.evaluate(() => Date.now());
		try {
			const { clock } = page.raw;
			const install = clock.install.bind(clock);
			clock.install = async (options) => {
				await install(options);
				await clock.runFor(60000);
			};
			await page.stopClock();
			const stopped = await now();
			await clock.runFor(80);
			expect(await now()).toBe(stopped + 80);
		} finally {
			await page.close();
		}
	});

	it('holds a movement midway until the test lets it go, and says when there is none to hold', async () => {
		const page = await openFixture('Probe');
		const fade = (ms: number, to: string) => () => page.raw.evaluate(([ms, to]) => void Object.assign(document.getElementById('probe-button')!.style, { transition: `opacity ${ms}ms linear`, opacity: to }), [ms, to] as const);
		const opacity = () => page.raw.evaluate(() => Number(getComputedStyle(document.getElementById('probe-button')!).opacity));
		try {
			const letGo = await midway(page.raw, '.telar', 50, fade(200, '0'));
			// Held, and not only slow: it is drawn again and is where it was
			expect(await page.raw.evaluate(() => document.getAnimations().map((one) => one.playState))).toEqual(['paused']);
			await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			expect(await opacity()).toBeCloseTo(0.75, 2);
			await letGo();
			await page.settled();
			expect(await opacity()).toBe(0);
			await expect(midway(page.raw, '.telar', 200, fade(100, '1'))).rejects.toThrow('the movement is over at 200 ms');
		} finally {
			await page.close();
		}
	});

	it('takes an element as still only when no timer is left that could move it', async () => {
		const page = await openFixture('Probe');
		try {
			await page.raw.evaluate(() => {
				// fixed wait: what the page still has to do
				setTimeout(() => (document.getElementById('probe-button')!.style.marginTop = '40px'), 900);
			});
			await still(page.raw, '#probe-button');
			expect(await page.raw.evaluate(() => document.getElementById('probe-button')!.style.marginTop)).toBe('40px');
		} finally {
			await page.close();
		}
	});

	it.each([0, 150])('looks at every frame from before something is done until nothing is left to do (page busy %i ms)', async (busy) => {
		const page = await openFixture('Probe', { busy });
		try {
			// fixed wait: what the page still has to do
			const act = `() => setTimeout(() => { document.body.dataset.at = 'one'; setTimeout(() => (document.body.dataset.at = 'two'), 400); }, 300)`;
			const seen = await during<string>(page, act, `() => document.body.dataset.at ?? 'none'`);
			expect(seen.filter((one, at) => one !== seen[at - 1])).toEqual(['none', 'one', 'two']);
		} finally {
			await page.close();
		}
	});

	it('looks at each frame as it was drawn, the first one too, when it is asked to', async () => {
		const page = await openFixture('Probe');
		try {
			// The first frame is drawn with what its layout sets off, and the second one changes it before anything else
			const act = `() => {
				const say = (at) => (document.body.dataset.at = at);
				say('started');
				new ResizeObserver(() => say('drawn')).observe(document.getElementById('probe-button'));
				requestAnimationFrame(() => requestAnimationFrame(() => say('next')));
			}`;
			const seen = await during<string>(page, act, `() => document.body.dataset.at ?? 'none'`, { drawn: true });
			expect([...new Set(seen)]).toEqual(['none', 'drawn', 'next']);
		} finally {
			await page.close();
		}
	});

	it('says it when a frame cannot be looked at, and not only what it saw before it', async () => {
		const page = await openFixture('Probe');
		try {
			const act = `() => { const one = document.getElementById('probe-button'); const from = one.parentElement; requestAnimationFrame(() => { one.remove(); requestAnimationFrame(() => from.append(one)); }); }`;
			await expect(during(page, act, `() => document.getElementById('probe-button').id`)).rejects.toThrow(/null/);
		} finally {
			await page.close();
		}
	});

	it('comes back once the last form that was sent, and one more after it, have reached the test', async () => {
		const page = await openFixture('Probe');
		const posts: string[] = [];
		try {
			page.raw.on('request', (request) => request.method() === 'POST' && posts.push(new URL(request.url()).pathname));
			await page.raw.route('**/probe-form', (route) => route.fulfill({ status: 204 }));
			for (let turn = 1; turn <= 5; turn++) {
				await page.raw.evaluate(() => {
					const frame = Object.assign(document.createElement('iframe'), { name: 'probe', hidden: true });
					const form = Object.assign(document.createElement('form'), { method: 'post', action: '/probe-form', target: 'probe' });
					document.body.append(frame, form);
					form.submit();
				});
				await allSent(page.raw);
				expect(posts.splice(0)).toEqual(['/probe-form', '/last-form']);
			}
		} finally {
			await page.close();
		}
	});

	it('sends the pointer events of a finger', async () => {
		const page = await openFixture('Probe', { width: 360, height: 760, touch: true });
		try {
			const pad = await page.rect('#pad');
			await page.swipe(
				{ x: pad.left + pad.width / 2, y: pad.top + 20 },
				{ x: pad.left + pad.width / 2, y: pad.top + 120 }
			);
			const events = await page.evaluate(() => (window as unknown as { __events: string[] }).__events);
			expect(events).toContain('pointerdown:touch');
			expect(events).toContain('pointermove:touch');
			expect(events).toContain('pointerup:touch');
		} finally {
			await page.close();
		}
	});

	it.skipIf(!nativeTouch())('a finger on a surface with touch-action none does not scroll the page', async () => {
		const page = await openFixture('Probe', { width: 360, height: 760, touch: true });
		try {
			const pad = await page.rect('#pad');
			await page.swipe({ x: pad.left + 40, y: pad.top + 120 }, { x: pad.left + 40, y: pad.top + 20 });
			expect(await page.evaluate(() => window.scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

describe('the engines of the harness', () => {
	it('opens in the engine of the run, and in the one asked for', async () => {
		const asked = await openFixture('Probe', { engine: 'webkit' });
		const other = await openFixture('Probe', { engine: 'chromium' });
		try {
			expect(asked.engine).toBe('webkit');
			expect(await asked.evaluate(() => navigator.userAgent)).toMatch(/AppleWebKit.*Safari/);
			expect(await asked.evaluate(() => navigator.userAgent)).not.toMatch(/Chrome/);
			expect(await other.evaluate(() => navigator.userAgent)).toMatch(/Chrome/);
			const run = await openFixture('Probe');
			expect(run.engine).toBe(currentEngine());
			await run.close();
		} finally {
			await asked.close();
			await other.close();
		}
	});

	it('opens WebKit with the touch and the pixel ratio of an iPhone 13', async () => {
		const page = await openFixture('Probe', { engine: 'webkit', touch: true });
		try {
			expect(await page.evaluate(() => window.devicePixelRatio)).toBe(3);
			expect(await page.evaluate(() => matchMedia('(hover:none)').matches && matchMedia('(pointer:coarse)').matches)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('the families of a page the harness hands over', () => {
	it('have arrived and been heard by the pieces that measure their own text', async () => {
		// A Field gives its input the room of its unit by the width of that text, which it hears from a ResizeObserver: that runs
		// in the frame that draws the new face, after `document.fonts.ready`
		const page = await openFixture('FieldFixture');
		try {
			// The files of the families are held back until the field has measured its unit with the fallback face
			let release = () => {};
			const held = new Promise<void>((resolve) => (release = resolve));
			await page.raw.route(/fonts\.gstatic\.com/, async (route) => {
				await held;
				await route.continue();
			});
			await page.raw.reload({ waitUntil: 'commit' });
			await page.raw.waitForSelector('html[data-ready="1"]');
			const measure = () =>
				page.evaluate(() => {
					const unit = document.querySelector<HTMLElement>('#transfer .suf')!;
					return { width: unit.offsetWidth, room: unit.parentElement!.style.getPropertyValue('--suf') };
				});
			await page.raw.waitForFunction(() => {
				const unit = document.querySelector<HTMLElement>('#transfer .suf')!;
				return document.fonts.status === 'loading' && unit.parentElement!.style.getPropertyValue('--suf') === `${unit.offsetWidth}px`;
			});
			const fallback = await measure();
			release();
			await page.fontsDrawn();
			const drawn = await measure();
			expect(drawn.width).not.toBe(fallback.width);
			expect(drawn.room).toBe(`${drawn.width}px`);
		} finally {
			await page.close();
		}
	});
});

describe('the keyboard the harness simulates', () => {
	for (const engine of ['chromium', 'webkit'] as const) {
		it(`cuts the visual viewport and puts it back in ${engine}, and the page hears it`, async () => {
			const page = await openFixture('Probe', { engine, width: 360, height: 760, touch: true });
			try {
				await page.evaluate(() => {
					const heard: string[] = [];
					(window as unknown as { __heard: string[] }).__heard = heard;
					for (const type of ['resize', 'scroll']) visualViewport!.addEventListener(type, () => heard.push(type));
				});
				const real = await page.evaluate(() => visualViewport!.height);
				await page.cutViewport({ height: real - 320, offsetTop: 40 });
				expect(await page.evaluate(() => [visualViewport!.height, visualViewport!.offsetTop, innerHeight])).toEqual([real - 320, 40, 760]);
				await page.cutViewport();
				expect(await page.evaluate(() => [visualViewport!.height, visualViewport!.offsetTop])).toEqual([real, 0]);
				expect(await page.evaluate(() => (window as unknown as { __heard: string[] }).__heard)).toEqual(['resize', 'scroll', 'resize', 'scroll']);
				// Safari also shrinks the layout viewport and scrolls the view
				await page.cutViewport({ height: real - 320, offsetTop: 80, innerHeight: 520 });
				expect(await page.evaluate(() => [visualViewport!.height, visualViewport!.offsetTop, innerHeight])).toEqual([real - 320, 80, 520]);
				await page.cutViewport();
				expect(await page.evaluate(() => [visualViewport!.height, visualViewport!.offsetTop, innerHeight])).toEqual([real, 0, 760]);
			} finally {
				await page.close();
			}
		});
	}
});

describe('what takes the focus in a page the harness hands over', () => {
	it('has been shown by the browser before the test goes on, so nothing else is shown in its place', async () => {
		// Busy, as a slow machine: there WebKit takes longer to show it, though not every time
		const TIMES = 10;
		const page = await openFixture('Probe', { width: 320, height: 300, busy: 100 });
		try {
			// A button that gives the focus to another one, out of sight, which is not to be shown
			await page.raw.evaluate(() => {
				document.body.insertAdjacentHTML('beforeend', '<div id="layer" style="position:fixed;inset:20px;overflow:auto"><button id="opener">Open</button><p style="height:600px"></p><button id="low">Low</button></div>');
				document.querySelector('#opener')!.addEventListener('click', () => document.querySelector<HTMLElement>('#low')!.focus({ preventScroll: true }));
			});
			const moved: number[] = [];
			for (let time = 0; time < TIMES; time++) {
				await page.raw.evaluate(() => (document.querySelector('#layer')!.scrollTop = 0));
				await page.raw.focus('#opener');
				await page.raw.evaluate(() => document.querySelector<HTMLElement>('#opener')!.click());
				await page.quiet();
				moved.push(await page.raw.evaluate(() => document.querySelector('#layer')!.scrollTop));
			}
			expect(moved).toEqual(Array(TIMES).fill(0));
		} finally {
			await page.close();
		}
	});

	it('has been shown before the test goes on when the Tab key takes it there', async () => {
		// Only on a machine that is slow of its own, as with `npm run test:slow`, is it late here
		const TIMES = 20;
		const page = await openFixture('Probe', { width: 320, height: 300, busy: 30 });
		try {
			await page.raw.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<button id="first">First</button><p style="height:1500px"></p><button id="low">Low</button>'));
			const shown: [string, boolean][] = [];
			for (let time = 0; time < TIMES; time++) {
				await page.raw.evaluate(() => {
					scrollTo(0, 0);
					document.querySelector<HTMLElement>('#first')!.focus({ preventScroll: true });
				});
				await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
				shown.push(await page.raw.evaluate(() => [document.activeElement!.id, scrollY > 0]));
			}
			expect(shown).toEqual(Array(TIMES).fill(['low', true]));
		} finally {
			await page.close();
		}
	});

	it('has been shown also in a page whose clock is stopped', async () => {
		const page = await openFixture('Probe');
		page.raw.setDefaultTimeout(5000);
		try {
			await page.stopClock();
			const stopped = await page.evaluate(() => Date.now());
			await page.raw.focus('#probe-button');
			await page.raw.keyboard.press('Tab');
			await page.raw.setViewportSize({ width: 400, height: 760 });
			expect(await page.evaluate(() => [Date.now(), innerWidth])).toEqual([stopped, 400]);
		} finally {
			await page.close();
		}
	}, 15000);
});

describe('the files the harness serves', () => {
	it('come whole and are not kept by the browser, the second time a page is opened too', async () => {
		const page = await openManual('components/buttons');
		try {
			const answers: { path: string; status: number; cache?: string }[] = [];
			page.raw.on('response', (response) => {
				const { origin, pathname } = new URL(response.url());
				if (origin === new URL(inject('harnessUrl')).origin) answers.push({ path: pathname, status: response.status(), cache: response.headers()['cache-control'] });
			});
			const address = page.raw.url();
			for (let time = 0; time < 2; time++) {
				await page.raw.goto(address);
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			}
			expect(answers.length).toBeGreaterThan(50);
			expect(answers.filter((one) => one.status !== 200 || one.cache !== 'no-store').slice(0, 5)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('the vite cache of the harness', () => {
	it("keeps the dependency cache of its server out of the repo's node_modules", async () => {
		const page = await openFixture('Probe');
		try {
			const cache = await serverCacheDir();
			expect(relative(repo, cache).startsWith('node_modules')).toBe(false);
			expect(cache.startsWith(tmpdir())).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('is the cache of the one server of the run, which every file shares', async () => {
		expect(await serverCacheDir()).toBe(inject('harnessCache'));
		const page = await openFixture('Probe');
		try {
			expect(page.raw.url().startsWith(inject('harnessUrl'))).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('names its cache after its process and starts once it is bundled, so closing it right away leaves nothing behind', async () => {
		const own = await startHarnessServer();
		const entries = readdirSync(own.cacheDir);
		await own.close();
		expect(basename(own.cacheDir).startsWith(`telar-vite-${process.pid}-`)).toBe(true);
		expect(entries.filter((name) => name.startsWith('deps_temp'))).toEqual([]);
		expect(entries).toContain('deps');
		expect(existsSync(own.cacheDir)).toBe(false);
	});
});
