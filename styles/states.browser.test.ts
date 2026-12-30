import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
type OpenOptions = NonNullable<Parameters<typeof openFixture>[1]>;

/** A page with one of every piece, whose colors change at once: these tests read where a state ends, never how it gets there. */
async function open(options: OpenOptions = {}): Promise<Page> {
	const page = await openFixture('StatesFixture', { width: 520, height: 900, ...options });
	await page.raw.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
	return page;
}

const named = (name: string) => `[data-name="${name}"]`;

/** A color as the browser computes it in the page, with its four parts to three decimals: two ways of writing one color read the same. */
const parts = (color: string) => {
	const [, kind, rest] = /^(rgba?|color)\((.*)\)$/.exec(color) ?? [];
	if (!kind) return color;
	const numbers = (rest.match(/[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
	const [r, g, b, alpha = 1] = kind === 'color' ? numbers : [numbers[0] / 255, numbers[1] / 255, numbers[2] / 255, numbers[3]];
	return alpha === 0 ? 'clear' : [r, g, b, alpha].map((one) => one.toFixed(2)).join(' ');
};

/** What the browser computes for a color written with the tokens. */
const written = async (page: Page, css: string) =>
	parts(
		await page.raw.evaluate((css) => {
			const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
			probe.style.backgroundColor = css;
			const color = getComputedStyle(probe).backgroundColor;
			probe.remove();
			return color;
		}, css)
	);

const ground = async (page: Page, selector: string) => parts((await page.style(selector, ['backgroundColor'])).backgroundColor);

const mix = (ink: string, amount: string, over: string) => `color-mix(in srgb,var(${ink}) ${amount},${over})`;

/** What a piece has at rest, pointed at and pressed, by what is behind it: the amounts of the list of states, written here on their own. */
const GROUNDS = {
	clear: ['transparent', mix('--text', '6%', 'transparent'), mix('--text', '12%', 'transparent')],
	rest: [mix('--text', '5%', 'transparent'), mix('--text', '11%', 'transparent'), mix('--text', '17%', 'transparent')],
	card: ['var(--surface-alt)', mix('--text', '6%', 'var(--surface-alt)'), mix('--text', '12%', 'var(--surface-alt)')],
	raised: ['var(--surface-raised)', mix('--text', '6%', 'var(--surface-raised)'), mix('--text', '12%', 'var(--surface-raised)')],
	accent: ['var(--accent)', mix('--text', '25%', 'var(--accent)'), mix('--text', '45%', 'var(--accent)')],
	danger: ['var(--danger)', mix('--text', '25%', 'var(--danger)'), mix('--text', '45%', 'var(--danger)')],
	'danger clear': ['transparent', mix('--danger', '8%', 'transparent'), mix('--danger', '16%', 'transparent')]
} as const;

/** Every piece that is touched, and what is behind it. */
const TOUCHED: Record<string, keyof typeof GROUNDS> = {
	[named('primary')]: 'accent',
	[named('destructive')]: 'danger',
	[named('tonal')]: 'rest',
	[named('secondary')]: 'clear',
	[named('text')]: 'clear',
	[named('text danger')]: 'danger clear',
	[named('icon')]: 'rest',
	[named('icon plain')]: 'clear',
	[named('icon primary')]: 'accent',
	[named('icon danger')]: 'danger clear',
	[named('icon float')]: 'raised',
	[named('pill')]: 'rest',
	[named('stepper')]: 'clear',
	[named('tab')]: 'clear',
	[named('day')]: 'rest',
	[named('date')]: 'rest',
	'[data-of="select"] select': 'rest',
	'[data-of="compact"] select': 'clear',
	'[data-of="slider"] .t-slider-go': 'rest',
	[named('search')]: 'rest',
	[named('upload')]: 'rest',
	[named('file zone')]: 'clear',
	[named('file dash')]: 'clear',
	[named('code tab')]: 'clear',
	[named('row')]: 'clear',
	[named('grip')]: 'clear',
	[named('contents row')]: 'card',
	[named('card row')]: 'card',
	[named('option card')]: 'card',
	[named('option')]: 'clear',
	[named('option danger')]: 'danger clear',
	[named('swipe')]: 'danger',
	[named('action')]: 'clear',
	[named('place')]: 'clear',
	[named('header')]: 'clear',
	[named('result')]: 'clear'
};

/** The ground of a piece at rest, with the pointer over it and held down. It leaves before it is let go, so nothing is activated. */
async function answers(page: Page, selector: string) {
	await page.raw.mouse.move(1, 1);
	const rest = await ground(page, selector);
	await page.raw.locator(selector).first().hover();
	const hover = await ground(page, selector);
	await page.raw.mouse.down();
	const press = await ground(page, selector);
	await page.raw.mouse.move(1, 1);
	await page.raw.mouse.up();
	return [rest, hover, press];
}

for (const theme of ['light', 'dark'] as const) {
	describe(`the states of every piece (${theme})`, () => {
		it('adds the same to a piece pointed at, and the double pressed, by what is behind it', async () => {
			const page = await open({ theme });
			try {
				const found: Record<string, string[]> = {};
				const expected: Record<string, string[]> = {};
				const grounds = Object.fromEntries(
					await Promise.all(Object.entries(GROUNDS).map(async ([name, colors]) => [name, await Promise.all(colors.map((one) => written(page, one)))] as const))
				);
				for (const [selector, behind] of Object.entries(TOUCHED)) {
					found[selector] = await answers(page, selector);
					expected[selector] = grounds[behind];
				}
				expect(found).toEqual(expected);
			} finally {
				await page.close();
			}
		});
	});
}

describe('a piece that opened something', () => {
	it('stays pressed while it is open', async () => {
		const page = await open();
		try {
			const OPENERS = ['primary', 'destructive', 'tonal', 'secondary', 'text', 'text danger', 'icon', 'icon plain', 'icon primary', 'icon danger', 'icon float', 'pill', 'date', 'action'];
			const found: Record<string, string> = {};
			const expected: Record<string, string> = {};
			for (const name of OPENERS) {
				await page.raw.locator(named(name)).evaluate((one) => one.setAttribute('aria-expanded', 'true'));
				found[name] = await ground(page, named(name));
				expected[name] = await written(page, GROUNDS[TOUCHED[named(name)]][2]);
			}
			expect(found).toEqual(expected);
		} finally {
			await page.close();
		}
	});

	it('stays pressed when it is a Select, in its two forms', async () => {
		const page = await open();
		try {
			for (const [selector, behind] of [['[data-of="select"] select', 'rest'], ['[data-of="compact"] select', 'clear']] as const) {
				// A list closes when the page scrolls: the field is in view, and at rest, before it opens
				await page.raw.locator(selector).scrollIntoViewIfNeeded();
				await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
				await page.raw.locator(selector).click();
				await page.raw.mouse.move(1, 1);
				expect(await ground(page, selector), selector).toBe(await written(page, GROUNDS[behind][2]));
				await page.raw.keyboard.press('Escape');
			}
		} finally {
			await page.close();
		}
	});
});

describe('a finger', () => {
	it('leaves every piece as it is at rest until it presses', async () => {
		const page = await open({ touch: true });
		try {
			for (const selector of Object.keys(TOUCHED)) {
				await page.raw.mouse.move(1, 1);
				const rest = await ground(page, selector);
				await page.raw.locator(selector).first().hover();
				expect(await ground(page, selector), selector).toBe(rest);
			}
		} finally {
			await page.close();
		}
	});
});
