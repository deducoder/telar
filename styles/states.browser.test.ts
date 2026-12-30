import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
type OpenOptions = NonNullable<Parameters<typeof openFixture>[1]>;

/** A page with one of every piece, whose colors change at once: these tests read where a state ends, never how it gets there. */
async function open(options: OpenOptions = {}, fixture = 'StatesFixture'): Promise<Page> {
	const page = await openFixture(fixture, { width: 720, height: 900, ...options });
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

/** How far two colors are, as `parts` writes them: 0 is the same one. */
const distance = (one: string, other: string) => {
	const [a, b] = [one, other].map((color) => color.split(' ').map(Number));
	return Math.max(...[0, 1, 2].map((i) => Math.abs(a[i] - b[i])));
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

const BLUE = mix('--accent', '12%', 'transparent');

/** What a piece has at rest, pointed at and pressed, by what is behind it: the amounts of the list of states, written here on their own. */
const GROUNDS = {
	clear: ['transparent', mix('--text', '6%', 'transparent'), mix('--text', '12%', 'transparent')],
	rest: [mix('--text', '5%', 'transparent'), mix('--text', '11%', 'transparent'), mix('--text', '17%', 'transparent')],
	card: ['var(--surface-alt)', mix('--text', '6%', 'var(--surface-alt)'), mix('--text', '12%', 'var(--surface-alt)')],
	raised: ['var(--surface-raised)', mix('--text', '6%', 'var(--surface-raised)'), mix('--text', '12%', 'var(--surface-raised)')],
	box: ['var(--surface)', mix('--text', '6%', 'var(--surface)'), mix('--text', '12%', 'var(--surface)')],
	inset: ['var(--surface-inset)', mix('--text', '6%', 'var(--surface-inset)'), mix('--text', '12%', 'var(--surface-inset)')],
	accent: ['var(--accent)', mix('--text', '25%', 'var(--accent)'), mix('--text', '45%', 'var(--accent)')],
	danger: ['var(--danger)', mix('--text', '25%', 'var(--danger)'), mix('--text', '45%', 'var(--danger)')],
	chosen: [BLUE, mix('--text', '6%', BLUE), mix('--text', '12%', BLUE)],
	'chosen solid': ['var(--accent-tint)', mix('--text', '6%', 'var(--accent-tint)'), mix('--text', '12%', 'var(--accent-tint)')],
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
	[named('float')]: 'raised',
	[named('time row')]: 'clear',
	[named('check')]: 'box',
	[named('radio')]: 'box',
	[named('pill')]: 'rest',
	[named('stepper')]: 'clear',
	[named('tab')]: 'clear',
	[named('group option')]: 'clear',
	[named('day')]: 'rest',
	[named('date')]: 'rest',
	'[data-of="select"] select': 'rest',
	'[data-of="compact"] select': 'clear',
	'[data-of="slider"] .t-slider-go': 'rest',
	[named('search')]: 'rest',
	[named('upload')]: 'rest',
	[named('file one')]: 'rest',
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
	...Object.fromEntries(
		['t-menu', 't-popover', 't-header--float', 't-tabbar'].flatMap((raised) =>
			['tonal inside', 'icon inside', 'date inside', 'select inside'].map((name) => [`[data-in="${raised}"] ${named(name)}${name === 'select inside' ? ' select' : ''}`, 'inset'] as const)
		)
	),
	[named('pill inside')]: 'inset'
};

/** The ones that are chosen: what they add goes over their blue, which is theirs or, where it slides from one to another, of the shape behind. */
const CHOSEN: Record<string, keyof typeof GROUNDS> = {
	[named('chosen pill')]: 'chosen',
	[named('chosen chip')]: 'chosen',
	[named('chosen day')]: 'chosen',
	[named('chosen tab')]: 'chosen',
	[named('chosen option')]: 'clear',
	[named('chosen place')]: 'chosen solid',
	[named('chosen header')]: 'chosen',
	[named('chosen bar')]: 'clear',
	[named('chosen page')]: 'chosen',
	[named('chosen code tab')]: 'chosen solid',
	[named('chosen row')]: 'chosen solid',
	[`${named('chosen date')}>span`]: 'accent',
	[named('check on')]: 'accent',
	[named('opened card')]: 'clear'
};

/** The ground of a piece at rest, with the pointer over it and held down. It leaves before it is let go, so nothing is activated. */
async function answers(page: Page, selector: string) {
	await page.raw.mouse.move(1, 1);
	const rest = await ground(page, selector);
	await page.raw.locator(selector).first().hover({ timeout: 3000 });
	const hover = await ground(page, selector);
	await page.raw.mouse.down();
	const press = await ground(page, selector);
	await page.raw.mouse.move(1, 1);
	await page.raw.mouse.up();
	return [rest, hover, press];
}

for (const theme of ['light', 'dark'] as const) {
	describe(`the states of every piece (${theme})`, () => {
		it.each([
			['a piece', TOUCHED],
			['what is chosen, over its blue,', CHOSEN]
		])('adds the same to %s pointed at, and the double pressed', async (_, pieces) => {
			const page = await open({ theme });
			try {
				const found: Record<string, string[]> = {};
				const expected: Record<string, string[]> = {};
				const grounds = Object.fromEntries(
					await Promise.all(Object.entries(GROUNDS).map(async ([name, colors]) => [name, await Promise.all(colors.map((one) => written(page, one)))] as const))
				);
				for (const [selector, behind] of Object.entries(pieces)) {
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

/** What draws the ring of a piece when it is not itself, and the ones that draw it inside: they go from edge to edge of what holds them. */
const RINGS: Record<string, { on?: string; inside?: 'shadow' | 'outline' }> = {
	[named('row')]: { inside: 'shadow' },
	[named('card row')]: { inside: 'shadow' },
	[`${named('line')} input`]: { on: named('line'), inside: 'shadow' },
	[`${named('option card')} input`]: { on: named('option card') },
	[`${named('chosen option')} input`]: { on: named('chosen option') },
	[named('option')]: { inside: 'outline' },
	[named('grip')]: { inside: 'outline' },
	[named('action')]: { inside: 'outline' },
	[named('place')]: { inside: 'outline' },
	[named('chosen place')]: { inside: 'outline' },
	[named('section')]: { inside: 'outline' },
	[named('chosen date')]: { on: `${named('chosen date')}>span` },
	'[data-of="slider"] input': { on: '[data-of="slider"] .t-slider-thumb' },
	[named('disclosure')]: { on: `${named('disclosure')} .t-disc-i` }
};
const ALONE = ['filter', 'seg link', 'bare', 'sliding pill', 'sliding chip', 'toolbar pill', 'primary', 'tonal', 'secondary', 'text', 'icon', 'icon plain', 'icon primary', 'icon float', 'pill', 'stepper', 'tab', 'day', 'search', 'upload', 'code tab', 'contents row', 'header', 'switch', 'switch on', 'check', 'check on', 'radio', 'chosen pill', 'chosen chip', 'chosen tab', 'chosen header', 'chosen bar', 'chosen page', 'chosen row'];

/** The ring a piece draws with the focus of the keyboard: its line, its color and where it goes. */
async function ring(page: Page, focused: string, on = focused) {
	await page.raw.keyboard.press('Shift');
	await page.raw.locator(focused).first().focus();
	const look = await page.style(on, ['outlineStyle', 'outlineWidth', 'outlineColor', 'outlineOffset', 'boxShadow']);
	const line = look.outlineStyle === 'solid' && look.outlineWidth !== '0px';
	const [, color = '', at = ''] = /^(.*\)) (.*)$/.exec(look.boxShadow.split(/, (?=rgb|color)/).at(-1)!) ?? [];
	return line ? [parts(look.outlineColor), Number.parseFloat(look.outlineOffset) < 0 ? 'inside' : `outside at ${look.outlineOffset}`] : look.boxShadow === 'none' ? ['no ring', look.outlineStyle] : [parts(color), at];
}

describe('the ring of the keyboard', () => {
	it('is blue in every piece, outside, or inside in the ones that go from edge to edge', async () => {
		const page = await open();
		try {
			const blue = await written(page, 'var(--accent)');
			const found: Record<string, string[]> = {};
			const expected: Record<string, string[]> = {};
			for (const [focused, { on, inside }] of [...ALONE.map((name) => [named(name), {}] as [string, { on?: string; inside?: string }]), ...Object.entries(RINGS)]) {
				found[focused] = await ring(page, focused, on);
				expected[focused] = [blue, inside === 'shadow' ? '0px 0px 0px 1.5px inset' : inside ? 'inside' : 'outside at 2px'];
			}
			expect(found).toEqual(expected);
		} finally {
			await page.close();
		}
	});
});

describe('the ring of what folds', () => {
	it.each(['light', 'dark'])('goes around its arrow and not around the whole row (%s)', async (theme) => {
		const page = await open({ props: { theme } });
		try {
			expect(await ring(page, named('disclosure'), `${named('disclosure')} .t-disc-i`)).toEqual([await written(page, 'var(--accent)'), 'outside at 2px']);
			expect((await page.style(named('disclosure'), ['outlineStyle'])).outlineStyle).toBe('none');
			const [row, arrow] = [await page.rect(named('disclosure')), await page.rect(`${named('disclosure')} .t-disc-i`)];
			expect([arrow.width, arrow.height]).toEqual([44, 44]);
			expect(row.width).toBeGreaterThan(arrow.width * 2);
		} finally {
			await page.close();
		}
	});
});

describe('a row that slides sideways or cuts what does not fit', () => {
	it.each(['sliding pill', 'sliding chip', 'toolbar pill'])('leaves room for the whole ring of what is inside, and stays as tall as it: %s', async (name) => {
		const page = await open();
		try {
			const room = await page.raw.locator(named(name)).evaluate((piece) => {
				const row = piece.parentElement!;
				const [inner, outer] = [piece.getBoundingClientRect(), row.getBoundingClientRect()];
				const { marginTop, marginBottom } = getComputedStyle(row);
				return { sides: [inner.top - outer.top, outer.bottom - inner.bottom, inner.left - outer.left], tall: outer.height + parseFloat(marginTop) + parseFloat(marginBottom) - inner.height, slides: row.scrollHeight - row.clientHeight };
			});
			// The ring goes 2 away and measures 1.5
			for (const side of room.sides) expect(side).toBeGreaterThanOrEqual(3.5);
			expect(room.slides).toBe(0);
			expect(room.tall).toBeLessThanOrEqual(name === 'sliding chip' ? 4 : 0);
		} finally {
			await page.close();
		}
	});
});

/** What takes the focus in every piece that answers, and what draws the ring of each one; `row`, inside, as it goes from edge to edge, and `line`, around its text. */
const ANSWERS: [string, string?, ('row' | 'line')?][] = [
	['field input'],
	['search input'],
	['search button'],
	['area textarea'],
	['select select'],
	['autocomplete input'],
	['code input', 'code .is-on'],
	['amount input', 'amount .t-stepper'],
	['amount button'],
	['stepper button']
];
const WRONG: typeof ANSWERS = [
	...ANSWERS,
	['compact select'],
	['date button'],
	['time input:not(.t-picker-native)'],
	['check input'],
	['check on input'],
	['switch input'],
	['choice input', 'choice .t-line', 'row'],
	['slider input[type=range]', 'slider .t-slider-thumb'],
	['file input', 'file .t-file-add'],
	['photo input', 'photo .t-file-add'],
	['files .t-file-again', undefined, 'line']
];
/** `field input` is the box of the piece called `field`. */
const inside = (at: string) => {
	const name = at.startsWith('check on ') ? 'check on' : at.split(' ')[0];
	return `${named(name)} ${at.slice(name.length + 1)}`;
};

/** A page with every piece that answers, once a person has been in each one: what is wrong shows when they leave it. */
async function answered(props: Record<string, string>) {
	const page = await open({ props }, 'StatesAnswersFixture');
	await page.raw.keyboard.press('Shift');
	await page.raw.evaluate(() => {
		for (const one of document.querySelectorAll<HTMLElement>('input,select,textarea,button')) one.focus();
		(document.activeElement as HTMLElement).blur();
	});
	await page.settled();
	return page;
}

/** The rings of the pieces of the page, and the ones they should have. */
async function rings(page: Page, pieces: typeof ANSWERS, color: string) {
	const found: Record<string, string[]> = {};
	const expected: Record<string, string[]> = {};
	for (const [focused, on = focused, row] of pieces) {
		found[focused] = await ring(page, inside(focused), inside(on));
		expected[focused] = [color, row === 'line' ? '0px 0px 0px 3.5px' : row ? '0px 0px 0px 1.5px inset' : 'outside at 2px'];
	}
	return { found, expected };
}

/** What a field has behind what is written in it, and the color of that text. */
const paper = async (page: Page) => {
	const all: Record<string, string[]> = {};
	for (const one of ['field input', 'area textarea', 'select select', 'autocomplete input', 'code .t-code-input>span', 'amount .t-stepper', 'stepper .t-stepper']) {
		const look = await page.style(inside(one), ['backgroundColor', 'color']);
		all[one] = [parts(look.backgroundColor), parts(look.color)];
	}
	return all;
};

describe('the red ring', () => {
	it('is the one of everything that destroys', async () => {
		const page = await open();
		try {
			const red = await written(page, 'var(--danger)');
			for (const name of ['destructive', 'text danger', 'icon danger']) expect(await ring(page, named(name)), name).toEqual([red, 'outside at 2px']);
			expect(await ring(page, named('option danger'))).toEqual([red, 'inside']);
			// Over its own red it would not be seen
			expect(await ring(page, named('swipe'))).toEqual([await written(page, 'var(--on-accent)'), 'inside']);
		} finally {
			await page.close();
		}
	});

	it.each(['light', 'dark'])('is the one of everything with an error, and its ground and its text stay (%s)', async (theme) => {
		const [page, plain] = await Promise.all([answered({ theme, error: 'Revisa este dato' }), answered({ theme })]);
		try {
			const red = await written(page, 'var(--danger)');
			const { found, expected } = await rings(page, WRONG, red);
			expect(found).toEqual(expected);
			expect(await ring(page, named('notice'))).toEqual([red, 'outside at 2px']);
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			expect(await paper(page)).toEqual(await paper(plain));
			// A box that is marked is red whole
			const look = await page.style(inside('check on input'), ['backgroundColor', 'borderTopColor']);
			expect([parts(look.backgroundColor), parts(look.borderTopColor)]).toEqual([red, red]);
		} finally {
			await Promise.all([page.close(), plain.close()]);
		}
	});
});

describe('a box of a code where the next character goes', () => {
	it.each(['light', 'dark'])('turns its line blue, with no ring, as a field does (%s)', async (theme) => {
		const page = await answered({ theme });
		try {
			await page.raw.keyboard.press('Shift');
			await page.raw.locator(inside('code input')).focus();
			const look = await page.style(inside('code .is-on'), ['outlineStyle', 'boxShadow']);
			expect([look.outlineStyle, parts(look.boxShadow.slice(0, look.boxShadow.indexOf(')') + 1)), look.boxShadow.slice(look.boxShadow.indexOf(')') + 2)]).toEqual(['none', await written(page, 'var(--accent)'), '0px 0px 0px 1px inset']);
			expect((await page.style(inside('code .t-code-input>span:not(.is-on)'), ['boxShadow'])).boxShadow).toBe('none');
		} finally {
			await page.close();
		}
	});
});

describe('a code that was answered, with the focus', () => {
	it.each([
		['light', 'error', 'var(--danger)'],
		['light', 'success', 'var(--success)'],
		['dark', 'error', 'var(--danger)'],
		['dark', 'success', 'var(--success)']
	])('keeps the edge of its answer and its ring outside, as a field does (%s, %s)', async (theme, answer, css) => {
		const page = await answered({ theme, [answer]: 'La respuesta' });
		try {
			const color = await written(page, css);
			expect(await ring(page, inside('code input'), inside('code .is-on'))).toEqual([color, 'outside at 2px']);
			const { boxShadow } = await page.style(inside('code .is-on'), ['boxShadow']);
			expect([parts(boxShadow.slice(0, boxShadow.indexOf(')') + 1)), boxShadow.slice(boxShadow.indexOf(')') + 2)]).toEqual([color, '0px 0px 0px 1px inset']);
			expect(await ring(page, inside('field input'))).toEqual([color, 'outside at 2px']);
			expect(parts((await page.style(inside('field input'), ['borderTopColor'])).borderTopColor)).toBe(color);
		} finally {
			await page.close();
		}
	});
});

describe('a slider with an error', () => {
	it.each(['light', 'dark'])('has its bar and its circle in red, and blue without it (%s)', async (theme) => {
		const page = await answered({ theme, error: 'Revisa este dato' });
		try {
			const look = async () => [(await page.style(inside('slider .t-slider-fill'), ['backgroundColor'])).backgroundColor, (await page.style(inside('slider .t-slider-thumb'), ['backgroundColor'])).backgroundColor].map(parts);
			const [red, blue] = [await written(page, 'var(--danger)'), await written(page, 'var(--accent)')];
			expect(await look()).toEqual([red, red]);
			await page.raw.evaluate(() => dispatchEvent(new Event('solved')));
			expect(await page.raw.locator(inside('slider input[type=range]')).getAttribute('aria-invalid')).toBeNull();
			await expect.poll(look).toEqual([blue, blue]);
		} finally {
			await page.close();
		}
	});
});

describe('a field that was checked', () => {
	it.each(['light', 'dark'])('has its line and its ring in green, and its ground and its text stay (%s)', async (theme) => {
		const [page, plain] = await Promise.all([answered({ theme, success: 'Está disponible' }), answered({ theme })]);
		try {
			const green = await written(page, 'var(--success)');
			const { found, expected } = await rings(page, ANSWERS, green);
			expect(found).toEqual(expected);
			for (const one of ['field input', 'area textarea', 'select select', 'autocomplete input']) {
				await page.raw.locator(inside(one)).first().focus();
				expect(parts((await page.style(inside(one), ['borderTopColor'])).borderTopColor), one).toBe(green);
			}
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			// The boxes of a code and an amount draw their line with a shadow
			for (const one of ['code .t-code-input>span', 'amount .t-stepper']) {
				const line = (await page.style(inside(one), ['boxShadow'])).boxShadow;
				expect([parts(line.slice(0, line.indexOf(')') + 1)), line.slice(line.indexOf(')') + 2)], one).toEqual([green, '0px 0px 0px 1px inset']);
			}
			expect(await paper(page)).toEqual(await paper(plain));
		} finally {
			await Promise.all([page.close(), plain.close()]);
		}
	});
});

/** The links that are alone, and their color at rest and pressed. */
const LOOSE: Record<string, [string, string]> = {
	link: ['var(--accent)', mix('--state-to', '45%', 'var(--accent)')],
	'minifoot link': ['var(--accent)', mix('--state-to', '45%', 'var(--accent)')],
	'footer link': ['var(--accent)', mix('--state-to', '45%', 'var(--accent)')],
	crumb: ['var(--text-muted)', 'var(--text)'],
	'way back': ['var(--text-muted)', 'var(--text)']
};

describe('a link that is alone', () => {
	const line = async (page: Page, name: string) => {
		const look = await page.style(named(name), ['color', 'textDecorationLine', 'textDecorationColor']);
		return [parts(look.color), look.textDecorationLine === 'underline' ? parts(look.textDecorationColor) : 'clear'];
	};
	const ringOf = (page: Page, name: string) =>
		page.raw.locator(named(name)).evaluate((one) => {
			const [box, own] = [one.getBoundingClientRect(), getComputedStyle(one, '::after')];
			return { drawn: own.content !== 'none', shadow: own.boxShadow, height: own.height, width: Number.parseFloat(own.width) - box.width, radius: own.borderTopLeftRadius, outline: getComputedStyle(one).outlineStyle };
		});

	it('has no ring until the keyboard reaches it', async () => {
		const page = await open({ width: 1100 });
		try {
			for (const name of Object.keys(LOOSE)) {
				await page.raw.hover(named(name));
				expect((await ringOf(page, name)).drawn, name).toBe(false);
			}
		} finally {
			await page.close();
		}
	});

	it.each(['light', 'dark'])('shows its line under the pointer, darkens its text pressed and has a ring with the keyboard (%s)', async (theme) => {
		// The way back of an AppBar is written only on a computer
		const page = await open({ props: { theme }, width: 1100 });
		try {
			const [found, expected]: Record<string, unknown>[] = [{}, {}];
			const accent = await written(page, 'var(--accent)');
			// The keyboard goes first with all of them: WebKit shows no focus that a script gives after the mouse
			const focused: Record<string, unknown[]> = {};
			for (const name of Object.keys(LOOSE)) {
				await page.raw.keyboard.press('Shift');
				await page.raw.locator(named(name)).focus();
				const { shadow, ...ring } = await ringOf(page, name);
				focused[name] = [ring, parts(shadow.replace(/\) .*/, ')')), shadow.replace(/.*\) /, ''), (await line(page, name))[1]];
				await page.raw.locator(named(name)).blur();
			}
			for (const [name, [color, pressed]] of Object.entries(LOOSE)) {
				const [rest, deep] = [await written(page, color), await written(page, pressed)];
				const seen: unknown[] = [await line(page, name)];
				await page.raw.hover(named(name));
				seen.push(await line(page, name));
				await page.raw.mouse.down();
				seen.push(await line(page, name));
				// Let go in its place: in WebKit a link that is pressed and left starts to be dragged
				await page.raw.mouse.up();
				await page.raw.mouse.move(0, 0);
				found[name] = [...seen, ...focused[name]];
				expected[name] = [[rest, 'clear'], [rest, rest], [deep, deep], { drawn: true, height: '30px', width: 12, radius: '8px', outline: 'none' }, accent, '0px 0px 0px 1.5px inset', 'clear'];
			}
			expect(found).toEqual(expected);
		} finally {
			await page.close();
		}
	});
});

describe('a link inside a paragraph', () => {
	it.each(['light', 'dark'])('draws its ring in the place of its line, whole in each of its lines, and moves no text (%s)', async (theme) => {
		const page = await open({ props: { theme } });
		try {
			const at = named('inline link');
			const places = () => page.raw.locator(at).evaluate((one) => [...one.getClientRects()].map((line) => [line.left, line.top, line.width, line.height]));
			await page.raw.locator(at).scrollIntoViewIfNeeded();
			const rest = await places();
			expect(rest).toHaveLength(2);
			await page.raw.keyboard.press('Shift');
			await page.raw.locator(at).focus();
			const look = await page.style(at, ['textDecorationColor', 'boxShadow', 'boxDecorationBreak', 'webkitBoxDecorationBreak', 'backgroundColor', 'outlineStyle']);
			const shadows = [...look.boxShadow.matchAll(/((?:rgba?|color)\([^)]*\)) ([^,]+)/g)].map(([, color, size]) => [parts(color), size]);
			expect(shadows).toEqual([
				[await written(page, 'var(--surface)'), '0px 0px 0px 2px'],
				[await written(page, 'var(--accent)'), '0px 0px 0px 3.5px']
			]);
			expect([parts(look.textDecorationColor), look.boxDecorationBreak ?? look.webkitBoxDecorationBreak, parts(look.backgroundColor), look.outlineStyle]).toEqual(['clear', 'clone', 'clear', 'none']);
			expect(await page.raw.locator(at).evaluate((one) => getComputedStyle(one, '::before').content)).toBe('none');
			expect(await places()).toEqual(rest);
			// It is drawn around every line, not only written
			const accent = await written(page, 'var(--accent)');
			const shot = await page.raw.screenshot();
			const drawn = await page.raw.evaluate(
				async ([data, lines]) => {
					const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
					const paper = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
					paper.drawImage(image, 0, 0);
					const scale = image.width / innerWidth;
					return (lines as number[][]).map(([x, y, w, h]) =>
						[
							[x - 2.75, y + h / 2],
							[x + w + 2.75, y + h / 2],
							[x + w / 2, y - 2.75],
							[x + w / 2, y + h + 2.75]
						].map(([left, top]) => `rgb(${[...paper.getImageData(Math.floor(left * scale), Math.floor(top * scale), 1, 1).data].slice(0, 3).join(', ')})`)
					);
				},
				[shot.toString('base64'), rest] as const
			);
			// Between two lines there is one side, the top of the lower one
			for (const [i, line] of drawn.entries()) for (const side of i < drawn.length - 1 ? line.slice(0, 3) : line) expect(distance(parts(side), accent)).toBeLessThan(0.35);
		} finally {
			await page.close();
		}
	});
});

/** The pieces that can be off, and what says it when it is not `disabled`. */
const OFF: [string, string?, string?][] = [
	...['primary', 'destructive', 'tonal', 'secondary', 'text', 'text danger', 'icon', 'icon plain', 'icon primary', 'icon danger', 'pill', 'stepper', 'action', 'switch', 'switch on', 'check', 'check on', 'radio', 'chosen pill', 'chosen chip', 'tab', 'day', 'chosen day', 'tile', 'swatch'].map((name) => [named(name)] as [string]),
	[named('upload'), 'is-disabled'],
	[named('file zone'), 'is-disabled'],
	[named('file dash'), 'is-disabled'],
	[named('time'), 'is-off'],
	[named('date in month'), 'aria-disabled', `${named('date in month')}>span`],
	[named('chosen date'), 'aria-disabled', `${named('chosen date')}>span`],
	['[data-of="slider"] .t-slider-go']
];

describe('a piece that is off', () => {
	it.each(['light', 'dark'])('is the same piece at half, and answers neither the pointer nor a press (%s)', async (theme) => {
		const page = await open({ props: { theme } });
		try {
			const look = (at: string) =>
				page.raw.locator(at).first().evaluate((one) => {
					let seen = 1;
					for (let each: Element | null = one; each; each = each.parentElement) seen *= Number(getComputedStyle(each).opacity);
					// A box and a swatch write no text, and the browser gives its own gray to the one they would write
					const box = one.matches('input,.t-swatch');
					const pick = (style: CSSStyleDeclaration, pseudo = false) => ({ backgroundColor: style.backgroundColor, boxShadow: style.boxShadow, ...(pseudo || style.borderTopWidth === '0px' ? {} : { borderTopColor: style.borderTopColor }), ...(box ? {} : { color: style.color, textDecorationColor: style.textDecorationColor }) });
					return { own: pick(getComputedStyle(one)), before: pick(getComputedStyle(one, '::before'), true), after: pick(getComputedStyle(one, '::after'), true), marks: [...one.querySelectorAll('*')].map((each) => pick(getComputedStyle(each))), seen };
				});
			const [found, expected]: Record<string, unknown>[] = [{}, {}];
			for (const [at, how, on = at] of OFF) {
				const rest = await look(on);
				await page.raw.locator(at).first().evaluate((one, how) => (how === 'aria-disabled' ? one.setAttribute(how, 'true') : how ? one.classList.add(how) : ((one as HTMLButtonElement).disabled = true)), how);
				const off = await look(on);
				await page.raw.hover(at, { force: true, timeout: 3000 });
				const pointed = await look(on);
				await page.raw.mouse.down();
				const pressed = await look(on);
				await page.raw.mouse.up();
				await page.raw.mouse.move(0, 0);
				found[at] = { off, pointed, pressed };
				const half = { ...rest, seen: 0.5 };
				expected[at] = { off: half, pointed: half, pressed: half };
			}
			expect(found).toEqual(expected);
		} finally {
			await page.close();
		}
	});
});

describe('what is off and has to be read', () => {
	it.each(['light', 'dark'])('writes all its text, its reason too, in the gray of the help, and only its box goes down to half (%s)', async (theme) => {
		const page = await open({ props: { theme } });
		try {
			const muted = await written(page, 'var(--text-muted)');
			const read = (name: string) =>
				page.raw.locator(named(name)).evaluate((piece) => {
					const paper = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
					const chain = (one: Element) => {
						const all: CSSStyleDeclaration[] = [];
						for (let each: Element | null = one; each; each = each.parentElement) all.push(getComputedStyle(each));
						return all;
					};
					const seen = (one: Element) => chain(one).reduce((all, { opacity }) => all * Number(opacity), 1);
					const luminance = () => {
						const [r, g, b] = [...paper.getImageData(0, 0, 1, 1).data].slice(0, 3).map((one) => (one / 255 <= 0.03928 ? one / 255 / 12.92 : ((one / 255 + 0.055) / 1.055) ** 2.4));
						return 0.2126 * r + 0.7152 * g + 0.0722 * b;
					};
					const fill = (color: string) => ((paper.fillStyle = color), paper.fillRect(0, 0, 1, 1));
					/** The contrast of a text with everything that is behind it, one ground over another. */
					const contrast = (one: Element) => {
						fill(getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--surface'));
						for (const { backgroundColor } of chain(one).reverse()) fill(backgroundColor);
						const ground = luminance();
						fill(getComputedStyle(one).color);
						const [light, dark] = [luminance(), ground].sort((a, b) => b - a);
						return (light + 0.05) / (dark + 0.05);
					};
					const writes = (one: Element) => one.matches('input:not([type=checkbox],[type=radio]),select') || [...one.childNodes].some((each) => each.nodeType === 3 && each.textContent!.trim());
					const all = [piece, ...piece.querySelectorAll('*')].filter((one) => !one.closest('.t-label,.t-vh,.t-help,option,script') && getComputedStyle(one).display !== 'none');
					return {
						texts: all.filter(writes).map((one) => [one.textContent!.trim(), getComputedStyle(one).color, seen(one), contrast(one)] as const),
						signs: all.filter((one) => one.matches('.t-ico')).map((one) => [getComputedStyle(one).color, seen(one)] as const),
						boxes: all.filter((one) => one.matches('.t-check,.t-radio')).map(seen)
					};
				});
			// What deletes keeps its red in its name and its symbol: only its reason is read as the rest
			const half = await written(page, mix('--danger', '50%', 'transparent'));
			for (const name of ['field off', 'select off', 'row off', 'line off', 'check line off', 'card off', 'option off', 'delete option off']) {
				const { texts, signs, boxes } = await read(name);
				if (name === 'delete option off') {
					const [label, ...reason] = texts;
					expect(parts(label[1]), name).toBe(half);
					expect(signs.length, name).toBe(1);
					for (const [color] of signs) expect(parts(color), `the sign of ${name}`).toBe(half);
					expect(reason.length, name).toBeGreaterThan(0);
					texts.splice(0, 1);
					signs.splice(0);
				}
				expect(texts.length, name).toBeGreaterThan(0);
				for (const [text, color, seen, contrast] of texts) {
					expect([text, parts(color), seen], name).toEqual([text, muted, 1]);
					expect(contrast, `${name}: ${text}`).toBeGreaterThanOrEqual(4.5);
				}
				for (const [color, seen] of signs) expect([parts(color), seen], `the sign of ${name}`).toEqual([muted, 1]);
				for (const seen of boxes) expect(seen, `the box of ${name}`).toBe(0.5);
			}
			// None of them answers the pointer
			for (const name of ['row off', 'line off', 'card off', 'option off', 'delete option off']) {
				const rest = await ground(page, named(name));
				await page.raw.hover(named(name), { force: true, timeout: 3000 });
				expect(await ground(page, named(name)), name).toBe(rest);
				await page.raw.mouse.down();
				expect(await ground(page, named(name)), name).toBe(rest);
				await page.raw.mouse.up();
			}
		} finally {
			await page.close();
		}
	});
});

describe('a piece in more than one state', () => {
	const BUTTONS = ['primary', 'destructive', 'tonal', 'secondary', 'text', 'text danger', 'icon', 'icon plain', 'icon primary', 'icon danger', 'icon float', 'float'];

	it('looks off over waiting, waiting over pressed and pressed over pointed at', async () => {
		const page = await open();
		try {
			const [found, expected]: Record<string, string[]>[] = [{}, {}];
			for (const name of BUTTONS) {
				const at = named(name);
				const piece = page.raw.locator(at);
				const [rest, , pressed] = await Promise.all(GROUNDS[TOUCHED[at]].map((one) => written(page, one)));
				const states: string[] = [];
				// Pointed at and pressed
				await piece.hover();
				await page.raw.mouse.down();
				states.push(await ground(page, at));
				// Waiting, while it is still pointed at and pressed, and with what it opened still open
				await piece.evaluate((one) => (one.classList.add('is-busy'), one.setAttribute('aria-expanded', 'true')));
				states.push(await ground(page, at));
				await page.raw.mouse.up();
				await piece.focus();
				await page.raw.keyboard.down('Space');
				states.push(await ground(page, at));
				await page.raw.keyboard.up('Space');
				// Off, while it still waits
				await piece.evaluate((one: HTMLButtonElement) => (one.disabled = true));
				states.push(await ground(page, at), name.endsWith('float') ? '0.5' : (await page.style(at, ['opacity'])).opacity);
				await page.raw.mouse.move(0, 0);
				found[name] = states;
				expected[name] = [pressed, rest, rest, rest, '0.5'];
			}
			expect(found).toEqual(expected);
		} finally {
			await page.close();
		}
	});

	it('looks off in a floating button by its sign or its text, and its ground stays', async () => {
		const page = await open();
		try {
			for (const [name, ink] of [['icon float', 'var(--line)'], ['float', mix('--text', '50%', 'transparent')]]) {
				await page.raw.locator(named(name)).evaluate((one: HTMLButtonElement) => (one.disabled = true));
				const look = await page.style(named(name), ['color', 'backgroundColor']);
				expect([parts(look.color), parts(look.backgroundColor)], name).toEqual([await written(page, ink), await written(page, 'var(--surface-raised)')]);
			}
		} finally {
			await page.close();
		}
	});

	it('adds up what is chosen, the focus and the answer of a field', async () => {
		const page = await open();
		try {
			// Chosen, pointed at and with the focus: its blue, what the pointer adds and its ring
			for (const name of ['chosen pill', 'chosen chip', 'chosen day']) {
				const at = named(name);
				await page.raw.locator(at).focus();
				await page.raw.keyboard.press('Shift+Tab');
				await page.raw.keyboard.press('Tab');
				await page.raw.hover(at);
				expect(await ground(page, at), name).toBe(await written(page, mix('--text', '6%', BLUE)));
				const { outlineColor, outlineStyle } = await page.style(at, ['outlineColor', 'outlineStyle']);
				expect([parts(outlineColor), outlineStyle], name).toEqual([await written(page, 'var(--accent)'), 'solid']);
			}
			// Marked, with an error and with the focus: its fill and its ring, both in red
			const at = named('check on');
			await page.raw.locator(at).evaluate((one) => one.setAttribute('aria-invalid', 'true'));
			await page.raw.locator(at).focus();
			await page.raw.keyboard.press('Shift+Tab');
			await page.raw.keyboard.press('Tab');
			const red = await written(page, 'var(--danger)');
			expect([await ground(page, at), parts((await page.style(at, ['outlineColor'])).outlineColor)]).toEqual([red, red]);
		} finally {
			await page.close();
		}
	});
});

describe('a chosen radio', () => {
	it.each(['light', 'dark'])('adds to its ring of accent what a filled button adds (%s)', async (theme) => {
		const page = await open({ theme });
		try {
			const at = named('radio');
			const line = async () => parts((await page.style(at, ['borderTopColor'])).borderTopColor);
			await page.raw.locator(at).evaluate((one: HTMLInputElement) => (one.checked = true));
			const found = [await line()];
			await page.raw.locator(at).hover();
			found.push(await line());
			await page.raw.mouse.down();
			found.push(await line());
			expect(found).toEqual(await Promise.all(GROUNDS.accent.map((one) => written(page, one))));
		} finally {
			await page.close();
		}
	});
});

describe('a piece that opened something', () => {
	it('stays pressed while it is open', async () => {
		const page = await open();
		try {
			const OPENERS = ['primary', 'destructive', 'tonal', 'secondary', 'text', 'text danger', 'icon', 'icon plain', 'icon primary', 'icon danger', 'icon float', 'float', 'pill', 'date', 'action', 'upload', 'file one', 'tonal inside', 'icon inside', 'date inside', 'pill inside'];
			const found: Record<string, string> = {};
			const expected: Record<string, string> = {};
			for (const name of OPENERS) {
				await page.raw.locator(named(name)).first().evaluate((one) => one.setAttribute('aria-expanded', 'true'));
				found[name] = await ground(page, named(name));
				expected[name] = await written(page, GROUNDS[TOUCHED[named(name)] ?? 'inset'][2]);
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
			for (const selector of Object.keys({ ...TOUCHED, ...CHOSEN })) {
				await page.raw.mouse.move(1, 1);
				const rest = await ground(page, selector);
				await page.raw.locator(selector).first().hover({ timeout: 3000 });
				expect(await ground(page, selector), selector).toBe(rest);
			}
		} finally {
			await page.close();
		}
	});
});

// WebKit has no forced colors to emulate
describe.skipIf(currentEngine() === 'webkit')('with the colors of a person', () => {
	const forced = async (page: Page) => {
		await page.raw.emulateMedia({ forcedColors: 'active' });
		return page;
	};

	it('tells the box that comes next, what folds and what cannot be deleted', async () => {
		const [page, answers] = await Promise.all([open().then(forced), answered({ error: 'Revisa este dato' }).then(forced)]);
		try {
			await answers.raw.locator(inside('code input')).focus();
			const next = await answers.style(inside('code .is-on'), ['outlineStyle', 'outlineColor']);
			expect([next.outlineStyle, parts(next.outlineColor)]).toEqual(['solid', await written(answers, 'Highlight')]);
			const rest = await answers.style(inside('code .t-code-input>span:not(.is-on)'), ['outlineColor']);
			expect(parts(rest.outlineColor)).not.toBe(await written(answers, 'Highlight'));
			await page.raw.keyboard.press('Shift');
			await page.raw.locator(named('disclosure')).focus();
			expect((await page.style(`${named('disclosure')} .t-disc-i`, ['outlineStyle'])).outlineStyle).toBe('solid');
			expect(parts((await page.style(named('delete option off'), ['color'])).color)).toBe(await written(page, 'GrayText'));
		} finally {
			await Promise.all([page.close(), answers.close()]);
		}
	});
});
