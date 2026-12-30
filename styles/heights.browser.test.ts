import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, openPiece } from '../tests/browser/harness';
import { piece as palettes } from '../tests/playground/pieces/CommandPalette.svelte';
import { piece as dialogs } from '../tests/playground/pieces/Dialog.svelte';
import { piece as popovers } from '../tests/playground/pieces/Popover.svelte';
import { piece as sheets } from '../tests/playground/pieces/Sheet.svelte';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true } as const;
/** A tablet, or a computer that is touched. */
const WIDE_TOUCH = { width: 1280, height: 800, touch: true } as const;
const COMPUTER = { width: 1280, height: 800 } as const;
type Opened = Awaited<ReturnType<typeof openFixture>>;
type Screen = { width: number; height: number; touch?: boolean };

const open = (screen: Screen, small = false) => openFixture('HeightsFixture', { ...screen, props: { small: String(small) } });

const FIELDS = ['text', 'money', 'units', 'icon', 'password', 'action', 'select', 'select with an icon', 'autocomplete', 'date', 'time', 'amount', 'range of dates', 'range of times', 'range of money'];

/** The box a person writes in, or opens, of each field, a range with its two. */
const boxes = (page: Opened) =>
	page.raw.locator('[data-field]').evaluateAll((all) =>
		Object.fromEntries(
			all.map((one) => {
				const drawn = [...one.querySelectorAll<HTMLElement>('.t-stepper--field, .t-input:not(.t-picker-native)')].filter((box) => box.getBoundingClientRect().width > 1);
				return [one.getAttribute('data-field')!, [...new Set(drawn.map((box) => box.getBoundingClientRect().height))]];
			})
		)
	);

/** The letter of what is written in each field. */
const letters = (page: Opened) =>
	page.raw.locator('[data-field]').evaluateAll((all) =>
		Object.fromEntries(all.map((one) => [one.getAttribute('data-field')!, [...new Set([...one.querySelectorAll<HTMLElement>('input, select, .t-input')].filter((box) => box.getBoundingClientRect().width > 1).map((box) => getComputedStyle(box).fontSize))]]))
	);

const same = (value: unknown) => Object.fromEntries(FIELDS.map((name) => [name, [value]]));

const size = async (page: Opened, name: string) => {
	const { width, height } = await page.rect(`[data-name="${name}"]`);
	return name.includes('icon') ? [width, height] : height;
};

describe('on a phone', () => {
	it('every field and the button with text are 48', async () => {
		const page = await open(PHONE);
		try {
			expect(await boxes(page)).toEqual(same(48));
			for (const name of ['button', 'tonal']) expect(await size(page, name), name).toBe(48);
		} finally {
			await page.close();
		}
	});

	it('the icon button beside a field or a button can be 48, as them', async () => {
		const page = await open(PHONE);
		try {
			expect(await size(page, 'large icon')).toEqual([48, 48]);
			expect((await boxes(page)).text).toEqual([48]);
		} finally {
			await page.close();
		}
	});

	it.each(['header', 'pill'])('the icon button of a bar is 44 (%s)', async (bar) => {
		const page = await open(PHONE);
		try {
			const { width, height } = await page.rect(`[data-bar="${bar}"]`);
			expect([width, height]).toEqual([44, 44]);
		} finally {
			await page.close();
		}
	});

	it('the small buttons, with text or with an icon, are 40', async () => {
		const page = await open(PHONE, true);
		try {
			for (const name of ['button', 'tonal']) expect(await size(page, name), name).toBe(40);
			for (const name of ['icon', 'second icon']) expect(await size(page, name), name).toEqual([40, 40]);
		} finally {
			await page.close();
		}
	});

	it('what is written in a field is 16, so the screen does not come closer', async () => {
		const page = await open(PHONE);
		try {
			expect(await letters(page)).toEqual(same('16px'));
		} finally {
			await page.close();
		}
	});
});

/** How far each button, icon and text inside a field is from its middle, and whether it stays inside. */
const inside = (page: Opened) =>
	page.raw.locator('[data-field]').evaluateAll((all) =>
		all.flatMap((one) =>
			[...one.querySelectorAll<HTMLElement>('.t-affix, .t-stepper--field, .t-select')].flatMap((whole) => {
				const box = (whole.matches('.t-stepper--field') ? whole : [...whole.querySelectorAll<HTMLElement>('.t-input')].find((input) => input.getBoundingClientRect().width > 1)!).getBoundingClientRect();
				return [...whole.querySelectorAll<HTMLElement | SVGElement>(':scope > button, :scope > .t-ico, :scope > .pre, :scope > .suf, :scope > select > button > span')]
					.map((part) => ({ part, at: part.getBoundingClientRect() }))
					.filter(({ at }) => at.width > 0)
					.map(({ part, at }) => ({
						name: `${one.getAttribute('data-field')} ${part.getAttribute('class') ?? part.tagName}`,
						off: Math.abs((at.top + at.bottom) / 2 - (box.top + box.bottom) / 2),
						whole: at.top >= box.top && at.bottom <= box.bottom && at.left >= box.left && at.right <= box.right
					}));
			})
		)
	);

describe('what goes inside a field', () => {
	it.each([[PHONE, 44], [COMPUTER, 40], [COMPUTER, 32]] as const)('and inside a loose select stays in the middle too (%o, %i)', async (screen, tall) => {
		const page = await open(screen, tall === 32);
		try {
			const found = await page.raw.locator('[data-loose] .t-select').evaluate((one) => {
				const middle = (node: Element) => (node.getBoundingClientRect().top + node.getBoundingClientRect().bottom) / 2;
				const box = one.querySelector('select')!;
				return { tall: box.getBoundingClientRect().height, off: [...one.querySelectorAll('.t-ico:not(option *), select > button > span')].map((part) => Math.abs(middle(part) - middle(box))) };
			});
			expect(found.tall).toBe(tall);
			expect(found.off.length).toBeGreaterThanOrEqual(3);
			expect(Math.max(...found.off)).toBeLessThanOrEqual(0.5);
		} finally {
			await page.close();
		}
	});

	it.each([
		['a phone', PHONE, false],
		['a wide screen that is touched', WIDE_TOUCH, false],
		['a computer', COMPUTER, false],
		['a computer, in the small size', COMPUTER, true]
	] as const)('fits whole and stays in the middle of its height on %s', async (_, screen, small) => {
		const page = await open(screen, small);
		try {
			const parts = await inside(page);
			expect(parts.length).toBeGreaterThan(15);
			expect(parts.filter(({ off, whole }) => off > 0.5 || !whole)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('on a computer with a mouse', () => {
	it('every field and the button, with text or with an icon, are 40, with the letter of 15', async () => {
		const page = await open(COMPUTER);
		try {
			expect(await boxes(page)).toEqual(same(40));
			expect(await letters(page)).toEqual(same('15px'));
			for (const name of ['button', 'tonal']) {
				expect(await size(page, name), name).toBe(40);
				expect(await page.style(`[data-name="${name}"]`, ['fontSize', 'lineHeight', 'paddingLeft']), name).toEqual({ fontSize: '15px', lineHeight: '22px', paddingLeft: '18px' });
			}
			for (const name of ['icon', 'large icon']) expect(await size(page, name), name).toEqual([40, 40]);
		} finally {
			await page.close();
		}
	});

	it('the small button is 32, with text, in the letter of 14, or with an icon', async () => {
		const page = await open(COMPUTER, true);
		try {
			for (const name of ['button', 'tonal']) {
				expect(await size(page, name), name).toBe(32);
				expect(await page.style(`[data-name="${name}"]`, ['fontSize', 'lineHeight', 'paddingLeft']), name).toEqual({ fontSize: '14px', lineHeight: '20px', paddingLeft: '14px' });
			}
			expect(await size(page, 'icon')).toEqual([32, 32]);
		} finally {
			await page.close();
		}
	});
});

describe('the small field', () => {
	it('is 32 on a computer with a mouse, with the letter of 14', async () => {
		const page = await open(COMPUTER, true);
		try {
			expect(await boxes(page)).toEqual(same(32));
			expect(await letters(page)).toEqual(same('14px'));
		} finally {
			await page.close();
		}
	});

	it.each([['a phone', PHONE], ['a wide screen that is touched', WIDE_TOUCH]] as const)('is a field like any other on %s: 48, with the letter of 16', async (_, screen) => {
		const page = await open(screen, true);
		try {
			expect(await boxes(page)).toEqual(same(48));
			expect(await letters(page)).toEqual(same('16px'));
		} finally {
			await page.close();
		}
	});
});

describe('on a wide screen that is touched', () => {
	it('all of them keep the sizes of a phone', async () => {
		const [wide, phone] = [await open(WIDE_TOUCH), await open(PHONE)];
		try {
			expect(await boxes(wide)).toEqual(same(48));
			expect(await letters(wide)).toEqual(same('16px'));
			for (const name of ['button', 'icon', 'large icon']) expect(await size(wide, name), name).toEqual(await size(phone, name));
		} finally {
			await wide.close();
			await phone.close();
		}
	});

	it('and what is small, 40', async () => {
		const page = await open(WIDE_TOUCH, true);
		try {
			for (const name of ['button', 'icon']) expect((await page.rect(`[data-name="${name}"]`)).height, name).toBe(40);
		} finally {
			await page.close();
		}
	});

	it('also in a window under 1024 with a mouse', async () => {
		const page = await open({ width: 1023, height: 800 });
		try {
			expect(await boxes(page)).toEqual(same(48));
		} finally {
			await page.close();
		}
	});
});

/** What answers in each point: the name of the button, or nothing. */
const at = (page: Opened, points: [number, number][]) => page.raw.evaluate((all) => all.map(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-name]')?.getAttribute('data-name') ?? null), points);

describe('a small piece is touched in 44', () => {
	const past = 2;

	it.each([
		['a phone', PHONE],
		['a wide screen that is touched', WIDE_TOUCH]
	] as const)('on %s it answers past its edge, and never over the one beside it or under it', async (_, screen) => {
		const page = await open(screen, true);
		try {
			for (const [first, second, across] of [['icon', 'second icon', true], ['above', 'below', false]] as const) {
				await page.raw.locator(`[data-name="${second}"]`).evaluate((one) => one.scrollIntoView({ block: 'center' }));
				const [a, b] = [await page.rect(`[data-name="${first}"]`), await page.rect(`[data-name="${second}"]`)];
				const middle = across ? a.top + a.height / 2 : a.left + a.width / 2;
				const point = (along: number): [number, number] => (across ? [along, middle] : [middle, along]);
				const [start, end, next, last] = across ? [a.left, a.right, b.left, b.right] : [a.top, a.bottom, b.top, b.bottom];
				expect(next - end, first).toBe(8);
				// Out of the pair, all of its 44; what each one shows is its own up to its edge
				expect(await at(page, [start - past + 1, last + past - 1, end - 0.5, next + 0.5].map(point)), first).toEqual([first, second, first, second]);
				// In what is between them one of the two answers, or nothing: never another
				for (const one of await at(page, [end + 1, end + 4, next - 1].map(point))) expect([first, second, null], first).toContain(one);
			}
			await page.raw.locator('[data-name="button"]').evaluate((one) => one.scrollIntoView({ block: 'center' }));
			const text = await page.rect('[data-name="button"]');
			expect(await at(page, [[text.left + 20, text.top - past + 0.5], [text.left + 20, text.bottom + past - 0.5], [text.right + 1, text.top + 10]])).toEqual(['button', 'button', null]);
		} finally {
			await page.close();
		}
	});
});

describe('what shares a row with a field on a computer', () => {
	const rows = (page: Opened) => page.raw.locator('[data-row]').evaluateAll((all) => Object.fromEntries(all.map((one) => [one.getAttribute('data-row')!, (one.querySelector('select, .t-stepper') ?? one).getBoundingClientRect().height])));

	it('is 40, as the field, and on a phone stays as it was', async () => {
		const [computer, phone] = [await open(COMPUTER), await open(PHONE)];
		try {
			expect(await rows(computer)).toEqual({ segments: 40, compact: 40, stepper: 40, search: 40 });
			expect(await computer.style('[data-row="stepper"] output', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '15px', lineHeight: '22px' });
			expect(await rows(phone)).toEqual({ segments: 48, compact: 44, stepper: 44, search: 44 });
		} finally {
			await computer.close();
			await phone.close();
		}
	});
});

/** What a person writes in, of Telar or of the product. */
const WRITTEN = 'input:not([type="file"], [type="checkbox"], [type="radio"], [type="range"])';

/** In each piece that holds fields or buttons, what goes out of it, is cut or goes over another. What a box scrolls counts only where that box shows it. */
const wrong = (page: Opened, holders = 'data-holder') =>
	page.raw.locator(`[${holders}]`).evaluateAll((holders, { named, WRITTEN }) =>
		holders.flatMap((holder) => {
			const own = holder.getAttribute(named)!;
			const box = holder.getBoundingClientRect();
			const shown = (one: Element) => {
				let { left, top, right, bottom } = one.getBoundingClientRect();
				for (let up = one.parentElement; up && up !== holder; up = up.parentElement) {
					if (!/auto|scroll/.test(getComputedStyle(up).overflow)) continue;
					const frame = up.getBoundingClientRect();
					[left, top, right, bottom] = [Math.max(left, frame.left), Math.max(top, frame.top), Math.min(right, frame.right), Math.min(bottom, frame.bottom)];
				}
				return { left, top, right, bottom };
			};
			const layer = (one: Element) => { const own = one.closest('.t-menu-wrap'); return !!own && own !== holder && holder.contains(own); };
			const seen = [...holder.querySelectorAll<HTMLElement>(`button, .t-input, ${WRITTEN}, .t-stepper, .t-select, .t-label, .t-help, h2, h3`)].filter((one) => one.getBoundingClientRect().width > 1 && one.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !one.matches('[inert]') && !layer(one)).filter((one) => { const a = shown(one); return a.right > a.left && a.bottom > a.top; });
			const name = (one: Element) => `${one.className} ${one.getAttribute('aria-label') ?? ''}`.trim();
			const found = seen.flatMap((one, at) => {
				const a = shown(one);
				const whole = one.getBoundingClientRect();
				const out = a.left < box.left - 0.5 || a.right > box.right + 0.5 || a.top < box.top - 0.5 || a.bottom > box.bottom + 0.5;
				// Its text, and not its scroll, which counts the room where it is touched
				const text = document.createRange();
				text.selectNodeContents(one);
				const written = text.getBoundingClientRect();
				const style = getComputedStyle(one);
				const cut = one.matches(WRITTEN) ? one.clientHeight > 1 && Math.min(parseFloat(style.lineHeight) || 0, parseFloat(style.fontSize) * 1.3) > one.clientHeight : one.matches('.t-btn') && (written.left < whole.left || written.right > whole.right || written.top < whole.top || written.bottom > whole.bottom);
				const over = seen.slice(at + 1).filter((other) => {
					if (one.contains(other) || other.contains(one) || (one.closest('.t-affix, .t-select, .t-stepper') ?? one) === other.closest('.t-affix, .t-select, .t-stepper')) return false;
					const b = shown(other);
					return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
				});
				return [out && `${own}: ${name(one)} goes out`, cut && `${own}: ${name(one)} is cut`, ...over.map((other) => `${own}: ${name(one)} over ${name(other)}`)];
			});
			return found.filter(Boolean);
		}), { named: holders, WRITTEN }
	);

describe('the pieces that hold fields and buttons', () => {
	it.each([
		['320', { width: 320, height: 700, touch: true }, false],
		['390', PHONE, false],
		['390, asked for in small', PHONE, true],
		['1280 with a finger', WIDE_TOUCH, false],
		['1280 with a mouse', COMPUTER, false],
		['1280 with a mouse, in small', COMPUTER, true]
	] as const)('cut nothing and put nothing over another at %s', async (_, screen, small) => {
		const page = await openFixture('HeightsHoldersFixture', { ...screen, props: { small: String(small) } });
		try {
			expect(await page.raw.locator('[data-holder] :is(button, .t-input)').count()).toBeGreaterThan(40);
			expect(await wrong(page)).toEqual([]);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
			// It does see what is wrong
			await page.raw.addStyleTag({ content: '.t-stepper--field{margin-top:-40px}' });
			expect((await wrong(page)).length).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});

	/** The pieces themselves, as the gallery draws them. */
	const PIECES = ['ActionBar', 'AppBar', 'Card', 'CardAct', 'ChipGroup', 'CodeBlock', 'DescriptionList', 'EditableList', 'Empty', 'FileUpload', 'FlowScreen', 'LineItems', 'List', 'Notice', 'NumberPair', 'PageHead', 'Place', 'RemovedPlace', 'ScrollBack', 'SectionHead', 'SummaryBar', 'Toast', 'Upload', 'WeekView'];

	/** What goes out of its piece on purpose: a row of chips that slides up to the edge, a handle in the margin and the room of a button around the line of its title. The two buttons of a file that failed meet only in a grid as narrow as a phone. */
	const KNOWN = [/^ChipGroup, One line( small)?: t-pill t-chip.* goes out$/, /^EditableList, .*: t-grip Mover goes out$/, /^SectionHead, .*: t-(link|iconbtn t-iconbtn--plain .*) goes out$/];

	it.each([
		['390', PHONE],
		['1280 with a mouse', COMPUTER]
	] as const)('nor does any of the pieces in its gallery at %s', async (_, screen) => {
		const found: string[] = [];
		for (const piece of PIECES) {
			const page = await openPiece(piece, screen);
			try {
				expect(await page.raw.locator('[data-state] :is(button, input, .t-btn)').count(), piece).toBeGreaterThan(0);
				found.push(...(await wrong(page, 'data-state')).map((one) => `${piece}, ${one}`));
			} finally {
				await page.close();
			}
		}
		expect(found.filter((one) => ![...KNOWN, ...(screen === PHONE ? [/^FileUpload, Grid: t-iconbtn t-file-off .* over t-iconbtn t-file-retry /] : [])].some((known) => known.test(one)))).toEqual([]);
	}, 90000);

	/** Those that open: what each state of the gallery opens, and the box to look at. */
	const OPENED = { Sheet: ['.t-sheet', sheets.opens], Dialog: ['.t-dialog', dialogs.opens], Popover: ['.t-popover', popovers.opens], CommandPalette: ['.t-palette', palettes.opens] } as const;

	it.each(Object.keys(OPENED).flatMap((piece) => ([['390', PHONE], ['1280 with a mouse', COMPUTER]] as const).map(([at, screen]) => [piece as keyof typeof OPENED, at, screen] as const)))('nor does %s once it is open, in any of its states, at %s', async (piece, _, screen) => {
		const [box, opens] = OPENED[piece];
		const found: string[] = [];
		let looked = 0;
		for (const [state, opener] of Object.entries(opens)) {
			const page = await openPiece(piece, screen);
			try {
				await page.raw.locator(`[data-state="${state}"] ${opener}`).first().click();
				const open = page.raw.locator(`${box}:visible`).last();
				await open.waitFor();
				await page.settled();
				await open.evaluate((one) => one.setAttribute('data-holder', 'open'));
				const inside = await page.raw.locator('[data-holder="open"] :is(button, input)').count();
				found.push(...(await wrong(page)).map((one) => `${state}, ${one}`));
				// It does look inside: what is moved out of it is seen
				await page.raw.addStyleTag({ content: '[data-holder="open"] :is(button,input){translate:-200vw!important}' });
				if (inside && (await wrong(page)).length) looked++;
			} finally {
				await page.close();
			}
		}
		expect(found).toEqual([]);
		expect(looked).toBeGreaterThan(0);
	}, 60000);

	it('nor does SidePanel, with a field and its two answers', async () => {
		const page = await openFixture('SidePanelZonesFixture', { ...COMPUTER, props: { field: '1', head: '1', foot: 'decide' } });
		try {
			await page.raw.locator('.t-sidepanel').evaluate((one) => one.setAttribute('data-holder', 'side panel'));
			expect(await page.raw.locator('.t-sidepanel :is(button, input)').count()).toBeGreaterThanOrEqual(3);
			expect(await wrong(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

/** The middle of what the first one of `selector` draws. */
const middle = (page: Opened, selector: string) =>
	page.raw.locator(selector).first().evaluate((one) => {
		const box = one.getBoundingClientRect();
		return { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
	});

describe('what was drawn for a button of 44 follows its size', () => {
	it('keeps the options of a card in the same place of its title on a phone and on a computer', async () => {
		const off: Record<string, number[]> = {};
		for (const [name, screen] of [['phone', PHONE], ['computer', COMPUTER]] as const) {
			const page = await openFixture('CardOptionsFixture', screen);
			try {
				for (const id of ['wrapped', 'deep']) {
					const icon = await middle(page, `#${id} .t-iconbtn`);
					const [title, card] = [await middle(page, `#${id} .t-card-head h4, #${id} .t-card-head h3`), await page.rect(`#${id} .t-card`)];
					(off[name] ??= []).push(icon.y - title.y, card.left + card.width - icon.x);
				}
			} finally {
				await page.close();
			}
		}
		expect(off.computer).toEqual(off.phone);
	});

	it('keeps the icon that folds SideNav over the ones of its links', async () => {
		for (const collapsed of ['0', '1']) {
			const page = await openFixture('SideNavFixture', { ...COMPUTER, props: { collapsed } });
			try {
				expect((await middle(page, '.t-sidenav-id .t-iconbtn .t-ico')).x, collapsed).toBe((await middle(page, '.t-sidenav a .t-ico')).x);
			} finally {
				await page.close();
			}
		}
	});

	it('keeps the button of a compact FileUpload as its box while its file goes up', async () => {
		const page = await openPiece('FileUpload', COMPUTER);
		try {
			const boxes = await page.raw.locator('.t-file--compact').evaluateAll((all) => all.flatMap((box) => [...box.querySelectorAll('.t-file-off')].map((one) => [box, one].map((each) => { const { left, top, width, height } = each.getBoundingClientRect(); return [left, top, width, height]; }))));
			expect(boxes.length).toBeGreaterThan(0);
			for (const [box, off] of boxes) expect(off).toEqual(box);
		} finally {
			await page.close();
		}
	});
});

describe('a small field on a computer changes only its size', () => {
	const written = (page: Opened, selector: string) => page.style(selector, ['fontFamily', 'fontWeight']);

	it('draws the dots of a password with the letter of the system, and its numbers as any other range', async () => {
		const [normal, small] = [await open(COMPUTER), await open(COMPUTER, true)];
		const ranges = await Promise.all(['false', 'true'].map((small) => openFixture('HeightsHoldersFixture', { ...COMPUTER, props: { small } })));
		try {
			for (const [one, other, selector] of [[normal, small, '[data-field="password"] input'], [ranges[0], ranges[1], '[data-holder="range of amounts"] input']] as const) expect(await written(other, selector), selector).toEqual(await written(one, selector));
		} finally {
			for (const page of [normal, small, ...ranges]) await page.close();
		}
	});

	it('opens from a small range the calendar of any other one', async () => {
		const seen: unknown[] = [];
		for (const small of ['false', 'true']) {
			const page = await openFixture('HeightsHoldersFixture', { ...COMPUTER, props: { small } });
			try {
				await page.raw.locator('[data-holder="range of dates"] .t-affix').first().click();
				const calendar = page.raw.locator('[data-holder="range of dates"] .t-menu-wrap').first();
				await expect.poll(() => calendar.locator('button').first().isVisible()).toBe(true);
				await page.settled();
				seen.push(await calendar.locator('button').evaluateAll((all) => all.map((one) => [one.getBoundingClientRect().height, one.querySelector('.t-ico')?.getBoundingClientRect().height ?? 0])));
			} finally {
				await page.close();
			}
		}
		expect(seen[1]).toEqual(seen[0]);
	});
});

describe('the button inside a field', () => {
	it.each([['a phone', PHONE], ['a wide screen that is touched', WIDE_TOUCH]] as const)('is touched in 44 on %s, and what is written beside it is still touched', async (_, screen) => {
		const page = await open(screen);
		try {
			for (const field of ['password', 'action']) {
				await page.raw.locator(`[data-field="${field}"]`).evaluate((one) => one.scrollIntoView({ block: 'center' }));
				const found = await page.raw.locator(`[data-field="${field}"]`).evaluate((one) => {
					const button = one.querySelector('.t-fieldbtn');
					if (!button) return 'no button';
					const box = button.getBoundingClientRect();
					const what = (x: number, y: number) => { const hit = document.elementFromPoint(x, y); return hit?.closest('.t-fieldbtn') === button ? 'button' : hit?.closest('.t-affix') ? 'field' : 'other'; };
					const y = (box.top + box.bottom) / 2;
					return [what(box.left - 1.5, y), what((box.left + box.right) / 2, box.top - 1.5), what(box.left - 4, y)];
				});
				expect(found, field).toEqual(['button', 'button', 'field']);
			}
		} finally {
			await page.close();
		}
	});
});
