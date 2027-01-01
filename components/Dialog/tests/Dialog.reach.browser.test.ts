import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { answers } from '../../../tests/browser/product';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

async function opened(fixture: string, props: Record<string, string>): Promise<Page> {
	const page = await openFixture(fixture, { width: 1280, height: 600, props });
	page.raw.setDefaultTimeout(5000);
	await page.raw.focus('#open');
	await page.raw.keyboard.press('Enter');
	await still(page, 1);
	return page;
}
/** Waits until there are that many dialogs and none moves. */
const still = (page: Page, count: number) =>
	page.raw.waitForFunction((many) => {
		const all = [...document.querySelectorAll('.t-dialog')];
		return all.length === many && all.every((one) => one.getAnimations().length === 0);
	}, count);
const focused = (page: Page) => page.raw.evaluate(() => (document.activeElement!.matches('.t-dialog-body') ? 't-dialog-body' : document.activeElement!.id) || document.activeElement!.className || document.activeElement!.tagName);

describe('the focus of a Dialog with something a person cannot reach', () => {
	for (const kind of ['hidden', 'none', 'invisible', 'inert', 'fieldset', 'closed']) {
		it(`starts on its first field and goes round with Tab: ${kind} first`, async () => {
			const page = await opened('DialogReachFixture', { first: kind });
			try {
				await expect.poll(() => focused(page)).toBe('f');
				await page.raw.keyboard.press('Shift+Tab');
				expect(await focused(page)).toBe('g');
			} finally {
				await page.close();
			}
		});

		it(`goes round with Tab: ${kind} last`, async () => {
			const page = await opened('DialogReachFixture', { last: kind });
			try {
				await expect.poll(() => focused(page)).toBe('f');
				await page.raw.keyboard.press('Tab');
				await page.raw.keyboard.press('Tab');
				expect(await focused(page)).toBe('f');
			} finally {
				await page.close();
			}
		});
	}
});

describe('a Dialog that asks before it closes, with another one', () => {
	for (const place of ['before', 'after', 'inside']) {
		for (const order of ['question', 'task', 'later']) {
			it(`gives the focus back to what opened the task when both close: question ${place}, ${order} first`, async () => {
				const page = await opened('DialogLeaveFixture', { place, order });
				try {
					await expect.poll(() => focused(page)).toBe('name');
					await page.raw.keyboard.press('Escape');
					await still(page, 2);
					await expect.poll(() => focused(page)).toBe('stay');
					await page.raw.keyboard.press('Tab');
					await page.raw.keyboard.press('Enter');
					if (order === 'later') {
						// Written inside the task, the question leaves with it
						await still(page, place === 'inside' ? 0 : 1);
						await answers(page);
					}
					await still(page, 0);
					expect(await focused(page)).toBe('open');
				} finally {
					await page.close();
				}
			});
		}

		it(`goes back to the task when the person stays: question ${place}`, async () => {
			const page = await opened('DialogLeaveFixture', { place });
			try {
				await expect.poll(() => focused(page)).toBe('name');
				await page.raw.keyboard.press('Escape');
				await still(page, 2);
				// Written before the task, the question is under it
				const box = await page.rect('#says');
				expect(await page.raw.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[role="alertdialog"]'), [box.left + 4, box.top + 4])).toBe(place !== 'before');
				await page.raw.keyboard.press('Enter');
				await still(page, 1);
				expect(await focused(page)).toBe('name');
			} finally {
				await page.close();
			}
		});
	}
});

describe('a tap out of a Dialog that stays open', () => {
	for (const touch of [false, true]) {
		const by = touch ? 'a finger' : 'the mouse';
		const out = (page: Page) => (touch ? page.raw.touchscreen.tap(20, 560) : page.raw.mouse.click(20, 560));
		/** The task open, with the focus in its second field, and how many times that field takes it from there. */
		const typing = async (props: Record<string, string>) => {
			const page = await openFixture('DialogLeaveFixture', { width: 800, height: 600, touch, props });
			page.raw.setDefaultTimeout(5000);
			await (touch ? page.raw.tap('#open') : page.raw.click('#open'));
			await still(page, 1);
			await (touch ? page.raw.tap('#note') : page.raw.click('#note'));
			await expect.poll(() => focused(page)).toBe('note');
			await page.raw.evaluate(() => {
				const seen = window as unknown as { __times: number };
				seen.__times = 0;
				document.querySelector('#note')!.addEventListener('focus', () => seen.__times++);
			});
			return page;
		};
		const times = (page: Page) => page.evaluate(() => (window as unknown as { __times: number }).__times);

		it.each(['yes', 'late'])(`goes back to the field the person was in when they stay, with ${by} (asks: ${'%s'})`, async (asks) => {
			const page = await typing({ asks });
			try {
				await out(page);
				if (asks === 'late') await answers(page);
				await still(page, 2);
				await expect.poll(() => focused(page)).toBe('stay');
				// A phone would show its keyboard again under the question
				if (asks === 'yes') expect(await times(page)).toBe(0);
				await (touch ? page.raw.tap('#stay') : page.raw.click('#stay'));
				await still(page, 1);
				expect(await focused(page)).toBe('note');
			} finally {
				await page.close();
			}
		});

		it(`leaves the focus in the field when nothing is asked, with ${by}`, async () => {
			const page = await typing({ asks: 'no' });
			try {
				await out(page);
				await page.quiet();
				expect(await focused(page)).toBe('note');
				await page.raw.keyboard.type('Hola');
				expect(await page.raw.inputValue('#note')).toBe('Hola');
			} finally {
				await page.close();
			}
		});

		it(`goes back to what opened the task when the person leaves, with ${by}`, async () => {
			const page = await typing({});
			try {
				await out(page);
				await still(page, 2);
				await (touch ? page.raw.tap('#leave') : page.raw.click('#leave'));
				await still(page, 0);
				expect(await focused(page)).toBe('open');
			} finally {
				await page.close();
			}
		});
	}
});

describe('the content of a Dialog that scrolls', () => {
	const BODY = '.t-dialog-body';
	const stop = (page: Page) => page.raw.locator(BODY).getAttribute('tabindex');

	it.each([
		['no control at all', {}, ['t-dialog-body', 't-dialog-body']],
		['a control in its head', { head: 'yes' }, ['close', 't-dialog-body', 'close']],
		['a control in its foot', { foot: 'yes' }, ['save', 't-dialog-body', 'save']],
		['one in each', { head: 'yes', foot: 'yes' }, ['close', 't-dialog-body', 'save', 'close']]
	])('is reached with Tab and scrolls with the arrows when it has nothing to reach, with %s', async (_, props, stops) => {
		const page = await opened('DialogReachFixture', { field: 'none', lines: '80', ...props } as Record<string, string>);
		try {
			await expect.poll(() => focused(page)).toBe(stops[0]);
			for (const next of stops.slice(1)) {
				await page.raw.keyboard.press('Tab');
				expect(await focused(page)).toBe(next);
			}
			for (const before of stops.slice(0, -1).reverse()) {
				await page.raw.keyboard.press('Shift+Tab');
				expect(await focused(page)).toBe(before);
			}
			while ((await focused(page)) !== 't-dialog-body') await page.raw.keyboard.press('Tab');
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => page.raw.locator(BODY).evaluate((body) => body.scrollTop)).toBeGreaterThan(0);
			expect(await page.raw.getByRole('group', { name: 'Elemento uno', exact: true }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('is no stop when it fits or has something to reach', async () => {
		for (const props of [{ field: 'none', head: 'yes' }, { lines: '80' }] as Record<string, string>[]) {
			const page = await opened('DialogReachFixture', props);
			try {
				expect([await stop(page), await page.raw.getByRole('group').count()]).toEqual([null, 0]);
			} finally {
				await page.close();
			}
		}
	});

	it('is a stop as soon as its content grows or the window gets lower, and stops being one with a field', async () => {
		const page = await opened('DialogReachFixture', { field: 'none', head: 'yes', lines: '14' });
		const press = (id: string) => page.raw.evaluate((one) => document.getElementById(one)!.click(), id);
		try {
			expect(await stop(page)).toBeNull();
			await press('more');
			await expect.poll(() => stop(page)).toBe('0');
			await press('less');
			await expect.poll(() => stop(page)).toBeNull();
			await page.raw.setViewportSize({ width: 1280, height: 460 });
			await expect.poll(() => stop(page)).toBe('0');
			// The focus of who was reading is not taken away
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('t-dialog-body');
			await press('late');
			await page.quiet();
			expect(await focused(page)).toBe('t-dialog-body');
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('h');
			await expect.poll(() => stop(page)).toBeNull();
		} finally {
			await page.close();
		}
	});

	it('shows its ring whole, inside the dialog', async () => {
		const page = await opened('DialogReachFixture', { field: 'none', lines: '80' });
		try {
			const ring = await page.style(BODY, ['outlineStyle', 'outlineWidth', 'outlineOffset']);
			expect(ring).toEqual({ outlineStyle: 'solid', outlineWidth: expect.stringMatching(/^[1-2](\.\d+)?px$/), outlineOffset: '-2px' });
		} finally {
			await page.close();
		}
	});

	it.skipIf(process.env.TELAR_ENGINE === 'webkit')('is still what an alert says', async () => {
		const page = await opened('DialogReachFixture', { field: 'none', lines: '80', head: 'yes', role: 'alertdialog' });
		try {
			await expect.poll(() => stop(page)).toBe('0');
			const session = await page.raw.context().newCDPSession(page.raw);
			const { nodes } = (await session.send('Accessibility.getFullAXTree')) as { nodes: { role?: { value: string }; description?: { value: string } }[] };
			expect(nodes.find((node) => node.role?.value === 'alertdialog')?.description?.value).toContain('Línea 1');
		} finally {
			await page.close();
		}
	});

	it('becomes a stop and stops being one without an error in the page', async () => {
		const page = await opened('DialogReachFixture', { field: 'none' });
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		try {
			await page.raw.evaluate(() => document.getElementById('more')!.click());
			await expect.poll(() => stop(page), { timeout: 5000 }).toBe('0');
			await page.raw.setViewportSize({ width: 1280, height: 4000 });
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			await expect.poll(() => stop(page), { timeout: 5000 }).toBeNull();
			await page.raw.setViewportSize({ width: 1280, height: 600 });
			await expect.poll(() => stop(page), { timeout: 5000 }).toBe('0');
			await page.quiet();
			expect(errors).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
