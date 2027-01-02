import { chromium, devices, webkit, type Browser, type BrowserContext, type CDPSession, type Page } from 'playwright';
import { inject } from 'vitest';
import { startHarnessServer, type HarnessServer } from './server';

let server: Promise<HarnessServer> | undefined;
const browsers: Partial<Record<Engine, Promise<Browser>>> = {};

/** The one server of the run (`global-server.ts`), shared by every file; a file run without it, as a script does, starts its own. */
function startServer(): Promise<HarnessServer> {
	server ??= (async () => {
		const url = inject('harnessUrl');
		if (url) return { url, cacheDir: inject('harnessCache'), close: async () => {} };
		return startHarnessServer();
	})();
	return server;
}

/** The theme a test of behavior runs in. What it checks (size, place, movement, focus) does not change with the theme, and
 * the parity of light and dark is the job of the tests of the tokens, so it runs once. */
export const behaviorThemes = ['light'] as const;

/** The browser engines the tests run in. WebKit is the engine of every browser on an iPhone. */
export type Engine = 'chromium' | 'webkit';

/** False in WebKit: it cannot send a finger that drags, so what the browser does under one (scroll, zoom, `touch-action`) is checked in Chromium only. */
export const nativeTouch = (): boolean => currentEngine() === 'chromium';

/** The engine of a test run: `TELAR_ENGINE=webkit` runs every test in WebKit, and Chromium is the default. */
export function currentEngine(): Engine {
	const engine = process.env.TELAR_ENGINE ?? 'chromium';
	if (engine !== 'chromium' && engine !== 'webkit') throw new Error(`TELAR_ENGINE must be chromium or webkit, not ${engine}`);
	return engine;
}

/** More switches for the Chromium of this worker, for what needs more of it than a test of behavior; set before its first page. */
export const chromiumSwitches: string[] = [];

/** The switches of Playwright this worker leaves out: without `--hide-scrollbars` a bar takes its width, as in a computer. Set before its first page. */
export const chromiumWithout: string[] = [];

/**
 * Whether the animations that end, those of a layer that enters among them, have ended. It runs in the page. One that follows the scroll
 * instead of the clock, as the fade under the bars at the bottom, runs as long as its page and is at rest whenever the page does not move.
 * WebKit says that one is finished as soon as its time is over, and goes on showing what it drew last: it leaves with the next frame,
 * unless it keeps its end (`fill`).
 */
export const atRest = () =>
	document.getAnimations().every((one) => {
		if (one.timeline !== document.timeline || one.effect?.getTiming().iterations === Infinity) return true;
		const drawn = ['forwards', 'both'].includes(one.effect?.getComputedTiming().fill ?? '');
		return one.playState !== 'running' && (one.playState !== 'finished' || drawn);
	});

function startBrowser(engine: Engine): Promise<Browser> {
	browsers[engine] ??=
		engine === 'webkit'
			? webkit.launch()
			: chromium.launch({ args: chromiumSwitches, ignoreDefaultArgs: chromiumWithout });
	return browsers[engine]!;
}

/**
 * Holds the transition of one property of an element from the moment it starts, on every page the document opens: the test, not
 * the machine, moves its clock. A test of a slide that samples the frames the browser draws depends on how many it gets to draw,
 * and on a slow machine it gets to draw too few. Call it in `prepare`, then read the transition with `heldAt`.
 */
export async function holdTransition(page: Page, selector: string, property: string): Promise<void> {
	await page.addInitScript(
		([selector, property]) => {
			addEventListener(
				'transitionrun',
				(event) => {
					const target = event.target as Element;
					const win = window as unknown as { __held?: { slide: Animation; target: Element; property: string } };
					if (win.__held || event.propertyName !== property || !target.matches?.(selector)) return;
					const slide = target.getAnimations().find((one) => (one as CSSTransition).transitionProperty === property);
					if (!slide) return;
					slide.pause();
					win.__held = { slide, target, property };
				},
				true
			);
		},
		[selector, property] as const
	);
}

/**
 * The value of the held property at each part of the time of its transition (0 is its start and 1 its end), as numbers. Waits
 * for the transition to start, and lets it end when it has been read.
 */
export async function heldAt(page: Page, parts: number[]): Promise<number[]> {
	// A transition that never starts is a failure of the test, said soon
	await page.waitForFunction(() => (window as unknown as { __held?: unknown }).__held !== undefined, undefined, { timeout: 5000 });
	return page.evaluate((parts) => {
		const { slide, target, property } = (window as unknown as { __held: { slide: Animation; target: Element; property: string } }).__held;
		const timing = slide.effect!.getComputedTiming();
		const values = parts.map((part) => {
			slide.currentTime = (timing.delay ?? 0) + Number(timing.duration) * part;
			return parseFloat(getComputedStyle(target).getPropertyValue(property));
		});
		slide.finish();
		return values;
	}, parts);
}

/**
 * Waits for an element to be still: in the same place for six frames, with nothing of the page on its way and no timer of a second
 * or less left that could move it again (the look a sheet takes at its field once more comes after half a second at most). A test
 * that measures where an element is and then touches it there depends on the element not moving in between, and a smooth scroll
 * takes as long as the machine lets it: on a slow one this only waits longer.
 */
export async function still(page: Page, selector: string): Promise<void> {
	await page.evaluate(`new Promise((resolve) => {
		const atRest = ${atRest};
		const one = document.querySelector(${JSON.stringify(selector)});
		const place = () => {
			const { left, top, width, height } = one.getBoundingClientRect();
			return [left, top, width, height].join(' ');
		};
		let last = place();
		let frames = 0;
		requestAnimationFrame(function look() {
			const now = place();
			frames = now === last && atRest() && !window.__pending.size ? frames + 1 : 0;
			last = now;
			if (frames >= 6) resolve();
			else requestAnimationFrame(look);
		});
	})`);
}

/** Where the Vite server of this harness keeps its pre-bundled dependencies. */
export async function serverCacheDir(): Promise<string> {
	return (await startServer()).cacheDir;
}

/** Stops the browser and the server the harness started. Call it once, after the last test of a file. */
export async function closeHarness(): Promise<void> {
	const [started, s] = [Object.values(browsers), server];
	server = undefined;
	delete browsers.chromium;
	delete browsers.webkit;
	for (const one of started) await (await one).close();
	await (await s)?.close();
}

export interface Point {
	x: number;
	y: number;
}

export interface Box {
	top: number;
	bottom: number;
	left: number;
	right: number;
	width: number;
	height: number;
}

/** Runs in the page from its first frame on: each frame it holds the page for `ms` before it lets it paint. */
function keepBusy(ms: number) {
	const spin = () => {
		const until = performance.now() + ms;
		while (performance.now() < until);
		requestAnimationFrame(spin);
	};
	requestAnimationFrame(spin);
}

/** The longest timer of a piece that `quiet` waits for: one that takes longer is not what an event set off, but something that lasts, as a notice. */
const LONGEST = 1000;

/** Runs in the page before anything else: keeps the timers that have not run yet, so `quiet` knows that something is still to come. */
function countTimers(longest: number) {
	type Timers = { setTimeout: (run: unknown, ms?: number, ...given: unknown[]) => number; clearTimeout: (id?: number) => void; __pending: Set<number> };
	const win = window as unknown as Timers;
	const pending = (win.__pending = new Set<number>());
	const [set, clear] = [win.setTimeout, win.clearTimeout];
	win.setTimeout = (run, ms = 0, ...given) => {
		if (typeof run !== 'function' || ms > longest) return set.call(window, run, ms, ...given);
		const ended = () => {
			pending.delete(id);
			run(...given);
		};
		const id = set.call(window, ended, ms);
		pending.add(id);
		return id;
	};
	win.clearTimeout = (id) => {
		if (id !== undefined) pending.delete(id);
		clear.call(window, id);
	};
}

export interface OpenOptions {
	/** `chromium` or `webkit`. Defaults to the engine of the run (`TELAR_ENGINE`). WebKit opens as an iPhone 13. */
	engine?: Engine;
	/** Defaults to 360, a phone. */
	width?: number;
	/** Defaults to 760. */
	height?: number;
	/** The `data-theme` the fixture is given. Defaults to light. */
	theme?: 'light' | 'dark';
	/** False leaves `?theme=` out of the address, as a person who types the address or follows a link of the manual: the page then decides the mode (the saved choice or the system, which `theme` also sets). Defaults to true. */
	askTheme?: boolean;
	/** A touch screen: a finger instead of a mouse. */
	touch?: boolean;
	/** The person asked the system for less motion. */
	reducedMotion?: boolean;
	/** Extra props for the fixture, passed in the address. */
	props?: Record<string, string>;
	/** Runs on the new page before it goes to its address, to answer its requests from the first one. */
	prepare?: (page: Page) => Promise<void>;
	/** Keeps the page busy this many ms every frame, as a loaded machine does: it paints few frames, far apart. */
	busy?: number;
}

export interface Finger {
	down(at: Point): Promise<unknown>;
	move(at: Point): Promise<unknown>;
	up(): Promise<void>;
}

/** A fixture open in a real Chromium page, with the few things the tests do to it. */
export class FixturePage {
	constructor(
		readonly raw: Page,
		private readonly context: BrowserContext,
		private readonly touch: boolean,
		readonly engine: Engine
	) {}

	evaluate<T>(fn: () => T): Promise<T> {
		return this.raw.evaluate(fn);
	}

	attribute(selector: string, name: string): Promise<string | null> {
		return this.raw.locator(selector).first().getAttribute(name);
	}

	/** The computed value of some CSS properties of an element, by their camelCase name. */
	style(selector: string, names: string[]): Promise<Record<string, string>> {
		return this.raw.locator(selector).first().evaluate((el, list) => {
			const computed = getComputedStyle(el) as unknown as Record<string, string>;
			return Object.fromEntries(list.map((name) => [name, computed[name]]));
		}, names);
	}

	/** The computed value of a custom property, like `--accent`. */
	variable(selector: string, name: string): Promise<string> {
		return this.raw.locator(selector).first().evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop).trim(), name);
	}

	/**
	 * Whether the phone may enlarge the text of an element: its `-webkit-text-size-adjust` and `text-size-adjust`. Safari of the
	 * iPhone enlarges small text it finds in a wide block (a line of code that slides sideways) unless they are `100%`. Where the
	 * engine knows them (Chromium) this is what it computes; WebKit of Playwright on Linux has no text autosizing and drops them,
	 * so there it is what the stylesheet declares in `rule` (`.t-codeblock`), read from the source the page loaded.
	 */
	textSizeAdjust(selector: string, rule: string): Promise<Record<string, string>> {
		return this.raw.locator(selector).first().evaluate((el, rule) => {
			const escaped = rule.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
			const declared = [...document.querySelectorAll('style')].map((style) => new RegExp(`(?:^|[\\n}])${escaped}\\{([^}]*)\\}`).exec(style.textContent ?? '')?.[1]).find((body) => body !== undefined) ?? '';
			const value = (prop: string) =>
				CSS.supports(prop, '100%') ? getComputedStyle(el).getPropertyValue(prop) : (new RegExp(`(?:^|;)${prop}:([^;]+)`).exec(declared)?.[1] ?? 'auto');
			return Object.fromEntries(['-webkit-text-size-adjust', 'text-size-adjust'].map((prop) => [prop, value(prop)]));
		}, rule);
	}

	/** Where an element is on the screen, in CSS pixels from its top left corner. */
	rect(selector: string): Promise<Box> {
		return this.raw.locator(selector).first().evaluate((el) => {
			const { top, bottom, left, right, width, height } = el.getBoundingClientRect();
			return { top, bottom, left, right, width, height };
		});
	}

	async scrollTo(y: number): Promise<void> {
		await this.raw.evaluate((to) => window.scrollTo(0, to), y);
		await this.raw.waitForFunction((to) => Math.abs(window.scrollY - to) < 1, y);
		// What follows the scroll, as the fade under the bars at the bottom, takes it in the frames the page draws after it
		await this.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
	}

	/**
	 * One finger, to put down, move and lift step by step. It needs `touch: true`.
	 * Chromium sends real touch events. WebKit has no way to send them (only taps), so there the page receives the
	 * pointer events and the touch events a finger makes, sent to the element where it was put down; the browser does not
	 * scroll or zoom for them, so what `touch-action` stops is only checked in Chromium.
	 */
	async finger(): Promise<Finger> {
		if (!this.touch) throw new Error('a finger needs a page opened with touch: true');
		if (this.engine === 'webkit') return this.syntheticFinger();
		const session: CDPSession = await this.context.newCDPSession(this.raw);
		const send = (type: string, point?: Point) =>
			session.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ x: point.x, y: point.y }] : [] });
		return {
			down: (at) => send('touchStart', at),
			move: (at) => send('touchMove', at),
			up: async () => {
				await send('touchEnd');
				await session.detach();
			}
		};
	}

	private syntheticFinger(): Finger {
		const send = (phase: 'down' | 'move' | 'up', point?: Point) =>
			this.raw.evaluate(
				({ phase, point }) => {
					const holder = window as unknown as { __finger?: { target: Element; last: { x: number; y: number } } };
					if (phase === 'down') {
						const target = document.elementFromPoint(point!.x, point!.y);
						if (!target) throw new Error('nothing under the finger');
						holder.__finger = { target, last: point! };
					}
					const finger = holder.__finger!;
					const at = point ?? finger.last;
					finger.last = at;
					const touch = { identifier: 1, target: finger.target, clientX: at.x, clientY: at.y, pageX: at.x + scrollX, pageY: at.y + scrollY, screenX: at.x, screenY: at.y };
					const list = phase === 'up' ? [] : [touch];
					const pointer = { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: at.x, clientY: at.y, bubbles: true, cancelable: true, composed: true, buttons: phase === 'up' ? 0 : 1 };
					const touchEvent = (type: string) => {
						const event = new Event(type, { bubbles: true, cancelable: true, composed: true });
						for (const [name, value] of Object.entries({ touches: list, targetTouches: list, changedTouches: [touch] })) Object.defineProperty(event, name, { value });
						return event;
					};
					const names = { down: ['pointerdown', 'touchstart'], move: ['pointermove', 'touchmove'], up: ['pointerup', 'touchend'] }[phase];
					finger.target.dispatchEvent(new PointerEvent(names[0], pointer));
					finger.target.dispatchEvent(touchEvent(names[1]));
					if (phase === 'up') delete holder.__finger;
				},
				{ phase, point }
			);
		// fixed wait: a finger takes time to move, and a sheet reads the speed of the drag to know a flick from a drag
		const frame = () => this.raw.waitForTimeout(16);
		return {
			down: (at) => send('down', at),
			move: async (at) => {
				await frame();
				await send('move', at);
			},
			up: () => send('up')
		};
	}

	/** Takes the clock of the page: from here on only `raw.clock.runFor` moves it, until `raw.clock.resume`. */
	async stopClock(): Promise<void> {
		await this.raw.clock.install({ time: 0 });
		// Installed, it still runs until it is paused, and it cannot be paused at a time that went by: no machine takes an hour
		await this.raw.clock.pauseAt(3_600_000);
	}

	/** One finger down at `from`, dragged to `to` in steps and lifted. It needs `touch: true`. */
	async swipe(from: Point, to: Point, steps = 10): Promise<void> {
		const finger = await this.finger();
		await finger.down(from);
		for (let step = 1; step <= steps; step++) {
			await finger.move({ x: from.x + ((to.x - from.x) * step) / steps, y: from.y + ((to.y - from.y) * step) / steps });
		}
		await finger.up();
	}

	/**
	 * Cuts the visual viewport the way the keyboard of a phone does: it is `height` tall and starts `offsetTop` down the layout
	 * viewport, which keeps its size, and the page gets the resize and scroll of the visual viewport. With no argument it puts the
	 * viewport back. The emulation draws no keyboard, so this is what the page sees of one; that a real phone reports the same
	 * is checked on the phone. Safari also shrinks the layout viewport: `innerHeight` is what `window.innerHeight` then reads,
	 * while the layout itself keeps its size.
	 */
	async cutViewport(cut?: { height: number; offsetTop?: number; innerHeight?: number }): Promise<void> {
		await this.raw.evaluate((cut) => {
			const viewport = window.visualViewport!;
			const holder = window as unknown as { __viewport?: { real: number; height: number; offsetTop: number; inner?: number } };
			const state = (holder.__viewport ??= { real: viewport.height, height: viewport.height, offsetTop: viewport.offsetTop });
			if (!Object.getOwnPropertyDescriptor(viewport, 'height')) {
				Object.defineProperty(viewport, 'height', { configurable: true, get: () => state.height });
				Object.defineProperty(viewport, 'offsetTop', { configurable: true, get: () => state.offsetTop });
			}
			if (cut?.innerHeight !== undefined && !Object.getOwnPropertyDescriptor(window, '__innerHeight')) {
				const real = Object.getOwnPropertyDescriptor(Window.prototype, 'innerHeight') ?? Object.getOwnPropertyDescriptor(window, 'innerHeight');
				const read = () => (real?.get ? real.get.call(window) : real?.value) as number;
				Object.defineProperty(window, '__innerHeight', { configurable: true, value: true });
				Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => state.inner ?? read() });
			}
			state.height = cut ? cut.height : state.real;
			state.offsetTop = cut?.offsetTop ?? 0;
			state.inner = cut?.innerHeight;
			viewport.dispatchEvent(new Event('resize'));
			viewport.dispatchEvent(new Event('scroll'));
		}, cut);
	}

	/**
	 * Waits for the families the page is loading and for the frame that draws them: a measure taken before they arrive is of
	 * the fallback face, and a piece that measures its own text hears the new face from a ResizeObserver, which runs in that
	 * frame, after `document.fonts.ready`. The first animation frame comes before the layout of its frame; the second, after.
	 */
	fontsDrawn(): Promise<void> {
		return this.raw.evaluate(async () => {
			await document.fonts.ready;
			await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		});
	}

	/**
	 * Comes back when the page has drawn two frames since the last event and has no transition left. A state comes a frame after
	 * its event (a hover, the end of a press) and the transition it starts, a frame after that: reading before is reading the state
	 * of before, and a pause of a fixed time reads a transition half way when a busy page starts it late. Counted in frames of the
	 * page and not in time, so a page too busy to draw them quickly only makes it wait longer.
	 */
	async settled(): Promise<void> {
		await this.raw.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
		await this.raw.waitForFunction(atRest);
		// One that keeps its end is over before that end is drawn
		await this.raw.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
	}

	/**
	 * Comes back when the page has nothing left to do: no timer of a second or less still to run, no transition going on, and nothing
	 * that changed, moved or took the focus in three turns of two frames. It is what a test waits for before it checks that something
	 * did not happen: after a fixed time, a slow page may not have got to do it yet, and the test passes without having looked. It does not know of a timer of more than a second, of one that repeats, of
	 * a request on its way, of what an iframe does nor of what the browser does by itself, as its long press: a test of one of those waits for it.
	 */
	async quiet(timeout = 20000): Promise<void> {
		const left = await this.raw.evaluate<string>(`(async () => {
			const atRest = ${atRest};
			const until = performance.now() + ${timeout};
			let changed = false;
			const change = () => (changed = true);
			const watch = new MutationObserver(change);
			watch.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
			for (const type of ['scroll', 'focusin', 'focusout']) addEventListener(type, change, true);
			try {
				for (let calm = 0; calm < 3; ) {
					changed = false;
					await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done))));
					const left = window.__pending.size ? 'a timer is still to run' : !atRest() ? 'something still moves' : changed ? 'it goes on changing' : '';
					calm = left ? 0 : calm + 1;
					if (left && performance.now() > until) return left;
				}
				return '';
			} finally {
				watch.disconnect();
				for (const type of ['scroll', 'focusin', 'focusout']) removeEventListener(type, change, true);
			}
		})()`);
		if (left) throw new Error(`the page is never quiet: ${left}`);
	}

	close(): Promise<void> {
		return this.context.close();
	}
}

/** Runs in the page before anything else: `__twoFrames` waits until it has drawn two frames, by its own clock also when a test takes that clock and stops it. */
function countFrames() {
	const [frame, later] = [requestAnimationFrame.bind(window), setTimeout.bind(window)];
	(window as unknown as { __twoFrames: () => Promise<void> }).__twoFrames = () => new Promise((done) => frame(() => frame(() => later(done))));
}

/**
 * WebKit scrolls to what takes the focus a moment after it takes it, and by then it shows what has it: on a slow machine, something else that
 * took it meanwhile, even one that asked not to be shown. A person takes longer than that between one key and the next. This comes back once it
 * is shown.
 */
const drawn = (page: Page) => page.evaluate(() => (window as unknown as { __twoFrames: () => Promise<void> }).__twoFrames());

/** `focus` and the Tab key come back once the browser has shown what took the focus. */
function focusWhole(page: Page): void {
	const press = page.keyboard.press.bind(page.keyboard);
	page.keyboard.press = async (key, options) => {
		await press(key, options);
		if (/(^|\+)Tab$/.test(key)) await drawn(page);
	};
	const focus = page.focus.bind(page);
	page.focus = async (...given) => {
		await focus(...given);
		await drawn(page);
	};
}

/**
 * A window that changes size tells its page a moment later, more so in WebKit and on a slow machine: `setViewportSize` comes back once
 * the page has the new size and has drawn with it. A phone of WebKit keeps the old width until its second change, so the wait ends by itself.
 * What took the focus before is shown in the window it had.
 */
function resizeWhole(page: Page): void {
	const resize = page.setViewportSize.bind(page);
	page.setViewportSize = async (size) => {
		await drawn(page);
		await resize(size);
		await page.waitForFunction(({ width, height }) => innerWidth === width && innerHeight === height, size, { timeout: 1000 }).catch(() => {});
		await drawn(page);
	};
}

async function openPage(query: Record<string, string>, options: OpenOptions): Promise<FixturePage> {
	const { engine = currentEngine(), width = 360, height = 760, askTheme = true, touch = false, reducedMotion = false, props = {}, busy = 0 } = options;
	// The mode of the page is also the one of its fixture: it may come among its props
	const theme = options.theme ?? (props.theme === 'dark' ? 'dark' : 'light');
	const vite = await startServer();
	const browser = await startBrowser(engine);
	// WebKit opens as an iPhone 13 (its user agent and pixel ratio); the touch and the size are the ones asked for, because
	// a page opened without `touch` is a desktop, where there is a mouse and the hover works.
	const context = await browser.newContext({
		...(engine === 'webkit' ? devices['iPhone 13'] : {}),
		hasTouch: touch,
		isMobile: touch,
		viewport: { width, height },
		colorScheme: theme,
		reducedMotion: reducedMotion ? 'reduce' : 'no-preference'
	});
	await context.addInitScript(countFrames);
	if (busy) await context.addInitScript(keepBusy, busy);
	const page = await context.newPage();
	await options.prepare?.(page);
	// After `prepare`: a clock it sets has timers of its own that never end, and only the ones of the page count
	await page.addInitScript(countTimers, LONGEST);
	const base = vite.url;
	const params = new URLSearchParams({ ...props, ...query, ...(askTheme ? { theme } : {}) });
	await page.goto(`${base}?${params}`);
	// Attached, not visible: an open layer fixes the body, and an `html` with nothing in its flow has no height
	await page.waitForSelector('html[data-ready="1"]', { state: 'attached' });
	// A layer a fixture mounts open plays its entrance: the page is at rest once those animations end.
	await page.waitForFunction(atRest);
	// The families load when the page first draws their text
	const fixture = new FixturePage(page, context, touch, engine);
	await fixture.fontsDrawn();
	resizeWhole(page);
	focusWhole(page);
	return fixture;
}

/** For `prepare`: the page opens on a system with that `platform` (`MacIntel`, `Win32`), the way the browser says it and with no client hints. */
export const onSystem = (platform: string) => async (page: Page) => {
	await page.addInitScript((value) => {
		Object.defineProperty(navigator, 'platform', { configurable: true, value });
		Object.defineProperty(navigator, 'userAgentData', { configurable: true, value: undefined });
	}, platform);
};

/** Opens a fixture of `tests/browser/fixtures/` in Chromium, mounted with dist/tokens.css and styles/telar.css. */
export function openFixture(name: string, options: OpenOptions = {}): Promise<FixturePage> {
	return openPage({ fixture: name }, options);
}

/** Opens the gallery page of a piece of the playground (`?piece=Name`), the one the playground shows for it. */
export function openPiece(name: string, options: OpenOptions = {}): Promise<FixturePage> {
	return openPage({ piece: name }, options);
}

/** Opens a page of the manual (`?doc=components/buttons`); an empty path is its start. */
export function openManual(path: string, options: OpenOptions = {}): Promise<FixturePage> {
	return openPage({ doc: path }, options);
}
