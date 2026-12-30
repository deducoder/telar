import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

async function opened(side: 'left' | 'right') {
	const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side } });
	await page.raw.click('button[aria-haspopup="menu"]');
	await page.raw.waitForSelector('.t-menu');
	return page;
}

describe('menu placement', () => {
	it('aligns to the right edge of a trigger that sits on the right of the screen', async () => {
		const page = await opened('right');
		try {
			const trigger = await page.rect('button[aria-haspopup="menu"]');
			const menu = await page.rect('.t-menu');
			expect(menu.right).toBeCloseTo(trigger.right, 0);
			expect(menu.left).toBeGreaterThanOrEqual(0);
			expect(menu.right).toBeLessThanOrEqual(360);
		} finally {
			await page.close();
		}
	});

	it('aligns to the left margin of the screen when the right edge would leave less than that margin', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side: 'near' } });
		try {
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length === 0);
			const trigger = await page.rect('button[aria-haspopup="menu"]');
			const menu = await page.rect('.t-menu');
			expect(trigger.right - menu.width).toBeGreaterThanOrEqual(0);
			expect(trigger.right - menu.width).toBeLessThan(16);
			expect(menu.left).toBeCloseTo(16, 0);
		} finally {
			await page.close();
		}
	});

	it('aligns to the left edge when the right edge would leave the screen', async () => {
		const page = await opened('left');
		try {
			const trigger = await page.rect('button[aria-haspopup="menu"]');
			const menu = await page.rect('.t-menu');
			expect(menu.left).toBeCloseTo(trigger.left, 0);
			expect(menu.left).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});
});

for (const theme of behaviorThemes) {
	describe(`menu disabled option (${theme})`, () => {
		async function withOff(off: string) {
			const page = await openFixture('MenuFixture', { theme, width: 360, height: 760, props: { off } });
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForSelector('.t-menu');
			return page;
		}
		const OFF = '.t-menu button.is-off';

		it('keeps the red of an option that deletes, at half, with its reason muted, and has no hover', async () => {
			const page = await withOff('short');
			try {
				const color = (value: string) =>
					page.evaluate<string>(`(()=>{const e=document.createElement('i');e.style.color=${JSON.stringify(value)};document.querySelector('.t-menu').append(e);const c=getComputedStyle(e).color;e.remove();return c})()`);
				const half = await color('color-mix(in srgb,var(--danger) 50%,transparent)');
				expect((await page.style(OFF, ['color'])).color).toBe(half);
				expect((await page.style(`${OFF} small`, ['color'])).color).toBe(await color('var(--text-muted)'));
				// One that does not delete is gray
				await page.raw.locator(OFF).evaluate((option) => option.classList.remove('danger'));
				expect((await page.style(OFF, ['color'])).color).toBe(await color('var(--text-muted)'));
				await page.raw.locator(OFF).evaluate((option) => option.classList.add('danger'));
				await page.raw.hover(OFF);
				expect((await page.style(OFF, ['backgroundColor'])).backgroundColor).toBe('rgba(0, 0, 0, 0)');
			} finally {
				await page.close();
			}
		});

		it('puts the reason on a second line of 13/18', async () => {
			const page = await withOff('short');
			try {
				const small = await page.style(`${OFF} small`, ['fontSize', 'lineHeight']);
				expect(small.fontSize).toBe('13px');
				expect(small.lineHeight).toBe('18px');
				const label = await page.rect(`${OFF} .t-menu-two`);
				const reason = await page.rect(`${OFF} small`);
				expect(Math.round(reason.height)).toBe(18);
				expect(reason.top).toBeGreaterThanOrEqual(label.top + 22);
			} finally {
				await page.close();
			}
		});

		it('lets a long reason take two lines and grows the menu to 296 at most', async () => {
			const page = await withOff('long');
			try {
				expect(Math.round((await page.rect('.t-menu')).width)).toBe(296);
				expect(Math.round((await page.rect(`${OFF} small`)).height)).toBe(36);
			} finally {
				await page.close();
			}
		});
	});
}

describe('menu that opens from its trigger', () => {
	const read = (selector: string) => `(() => {
		const style = getComputedStyle(document.querySelector('${selector}'));
		return { clip: style.clipPath, opacity: style.opacity, visibility: style.visibility, property: style.transitionProperty, duration: style.transitionDuration, delay: style.transitionDelay, timing: style.transitionTimingFunction, translate: style.translate, transform: style.transform };
	})()`;
	type Read = { clip: string; opacity: string; visibility: string; property: string; duration: string; delay: string; timing: string; translate: string; transform: string };
	// A curve token as the browser writes a transition with it
	const curve = (page: Awaited<ReturnType<typeof openFixture>>, name: string) => page.evaluate<string>(`(() => {
		const probe = document.querySelector('.telar').appendChild(document.createElement('i'));
		probe.style.transitionTimingFunction = 'var(${name})';
		const written = getComputedStyle(probe).transitionTimingFunction;
		probe.remove();
		return written;
	})()`);
	const first = (timing: string) => timing.split(/,\s*(?![^()]*\))/)[0];
	const whole = async (page: Awaited<ReturnType<typeof openFixture>>) => {
		for (const selector of ['.t-menu', '.t-menu-fill']) expect(((await page.raw.evaluate(read(selector))) as Read).clip, selector).toBe('none');
	};

	it('is hidden 8 px above its place while it is closed, with every option whole', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side: 'right' } });
		try {
			const wrap = (await page.raw.evaluate(read('.t-menu-wrap'))) as Read;
			expect(wrap.visibility).toBe('hidden');
			expect(wrap.opacity).toBe('0');
			expect(wrap.translate).toBe('0px -8px');
			await whole(page);
		} finally {
			await page.close();
		}
	});

	// A loaded machine paints few frames, far apart: the arrival is held at 40 ms of its own time, which no machine can miss
	it.each([0, 250])('arrives whole in 200 ms coming down 8 px, with its shadow from the start, busy %i ms a frame', async (busy) => {
		const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side: 'right' }, busy });
		try {
			await page.raw.evaluate(async () => {
				document.querySelector<HTMLElement>('button[aria-haspopup="menu"]')!.click();
				let moving: Animation[] = [];
				while (moving.length === 0) {
					await new Promise((resolve) => requestAnimationFrame(resolve));
					moving = document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true });
				}
				for (const animation of moving) {
					animation.pause();
					animation.currentTime = 40;
				}
			});
			const wrap = (await page.raw.evaluate(read('.t-menu-wrap'))) as Read;
			expect(wrap.property).toBe('opacity, translate');
			expect(wrap.duration).toBe('0.2s, 0.2s');
			expect(first(wrap.timing)).toBe(await curve(page, '--ease-out'));
			const y = Number(wrap.translate.split(' ')[1]?.replace('px', '') ?? 0);
			expect(y).toBeLessThan(0);
			expect(y).toBeGreaterThan(-8);
			await whole(page);
			expect(((await page.raw.evaluate(read('.t-menu-shadow'))) as Read).opacity).toBe('1');
			await page.raw.evaluate(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).forEach((animation) => animation.play()));
			// Its end is read once nothing in it moves, not after a fixed time the runner may not keep
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length === 0, undefined, { polling: 50 });
			const done = (await page.raw.evaluate(read('.t-menu-wrap'))) as Read;
			expect(done.visibility).toBe('visible');
			expect(done.opacity).toBe('1');
			expect(['none', '0px']).toContain(done.translate);
		} finally {
			await page.close();
		}
	});

	it('never scales its text: nothing in it is transformed while it opens or closes', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side: 'right' } });
		try {
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForTimeout(60);
			const open = await page.raw.evaluate(`[...document.querySelectorAll('.t-menu, .t-menu *')].map((node) => getComputedStyle(node).transform)`);
			expect(new Set(open as string[])).toEqual(new Set(['none']));
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForTimeout(60);
			const closing = await page.raw.evaluate(`[...document.querySelectorAll('.t-menu, .t-menu *')].map((node) => getComputedStyle(node).transform)`);
			expect(new Set(closing as string[])).toEqual(new Set(['none']));
		} finally {
			await page.close();
		}
	});

	it('goes back the way it came, faster: up 8 px in 150 ms accelerating, and whole until it is gone', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side: 'right' } });
		try {
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForTimeout(450);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForTimeout(20);
			const wrap = (await page.raw.evaluate(read('.t-menu-wrap'))) as Read;
			expect(wrap.property).toBe('opacity, translate, visibility, transform');
			expect(wrap.duration).toBe('0.15s, 0.15s, 0s, 0s');
			expect(wrap.delay.split(', ')[2]).toBe('0.15s');
			expect(wrap.delay.split(', ')[3]).toBe(wrap.delay.split(', ')[2]);
			expect(first(wrap.timing)).toBe(await curve(page, '--ease-in'));
			await whole(page);
			await page.raw.waitForTimeout(400);
			const gone = (await page.raw.evaluate(read('.t-menu-wrap'))) as Read;
			expect(gone.visibility).toBe('hidden');
			expect(gone.translate).toBe('0px -8px');
		} finally {
			await page.close();
		}
	});
});

describe('menu on a phone that asks for less motion', () => {
	const read = `(() => { const wrap = getComputedStyle(document.querySelector('.t-menu-wrap')); return { translate: wrap.translate, duration: wrap.transitionDuration }; })()`;

	it('only appears and disappears in 120 ms, without moving', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 760, reducedMotion: true });
		try {
			expect(await page.raw.evaluate(read)).toEqual({ translate: 'none', duration: '0.12s, 0.12s, 0s, 0s' });
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForTimeout(20);
			expect(await page.raw.evaluate(read)).toEqual({ translate: 'none', duration: '0.12s, 0.12s' });
		} finally {
			await page.close();
		}
	});
});

const closed = (page: Awaited<ReturnType<typeof openFixture>>) => page.evaluate(() => (window as unknown as { __closed: boolean }).__closed);
const expanded = (page: Awaited<ReturnType<typeof openFixture>>) => page.attribute('[aria-haspopup="menu"]', 'aria-expanded');

describe('Escape on a menu inside a sheet', () => {
	it('closes only the menu when the focus is inside it, and the next Escape closes the sheet', async () => {
		const page = await openFixture('SheetMenuFixture', { width: 390, height: 700 });
		try {
			await page.raw.click('[aria-haspopup="menu"]');
			await page.raw.waitForSelector('.t-menu [role="menuitem"]:focus');
			await page.raw.keyboard.press('Escape');
			expect(await expanded(page)).toBe('false');
			expect(await closed(page)).toBe(false);
			await page.raw.keyboard.press('Escape');
			expect(await closed(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('closes only the menu when the focus is on its button', async () => {
		const page = await openFixture('SheetMenuFixture', { width: 390, height: 700 });
		try {
			await page.raw.click('[aria-haspopup="menu"]');
			await page.raw.waitForSelector('.t-menu [role="menuitem"]:focus');
			await page.raw.focus('[aria-haspopup="menu"]');
			await page.raw.keyboard.press('Escape');
			expect(await expanded(page)).toBe('false');
			expect(await closed(page)).toBe(false);
		} finally {
			await page.close();
		}
	});
});
