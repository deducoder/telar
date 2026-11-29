import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import { componentSources } from '../../../tests/repo/components';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const open = () => openFixture('HoldScriptFixture', { width: 390, height: 700, touch: true });

/**
 * The cases whose `contextmenu` the page cancelled. Android opens the menu of a held link from that event, which no browser of
 * these tests draws, so what is checked is whether it was cancelled. `before` is the last thing done: a browser whose event does
 * not say which pointer it came from is read from it.
 */
const cancelled = (page: Page, mark: string, pointerType: string | null, before?: 'touch' | 'mouse' | 'key') =>
	page.raw.locator(`[${mark}]`).evaluateAll(
		(cases, [attribute, type, before]) =>
			cases.flatMap((one) => {
				const target = one.querySelector('a')!;
				if (before === 'key') target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true }));
				else if (before) target.dispatchEvent(new PointerEvent('pointerdown', { pointerType: before, bubbles: true }));
				const init = { bubbles: true, cancelable: true };
				const event = type === null ? new MouseEvent('contextmenu', init) : new PointerEvent('contextmenu', { ...init, pointerType: type });
				target.dispatchEvent(event);
				return event.defaultPrevented ? [one.getAttribute(attribute!)!] : [];
			}),
		[mark, pointerType, before ?? null] as const
	);

describe('the menu of a link held with a finger', () => {
	it('is stopped on every control of the app and nowhere else', async () => {
		const page = await open();
		try {
			const controls = await page.raw.locator('[data-control]').count();
			expect(await cancelled(page, 'data-control', 'touch')).toHaveLength(controls);
			expect(await cancelled(page, 'data-content', 'touch')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('is left to the browser when it comes from a mouse or the keyboard', async () => {
		const page = await open();
		try {
			expect(await cancelled(page, 'data-control', 'mouse', 'touch')).toEqual([]);
			expect(await cancelled(page, 'data-control', '', 'touch')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('reads the last pointer when the event does not say which one it was', async () => {
		const page = await open();
		try {
			const controls = await page.raw.locator('[data-control]').count();
			expect(await cancelled(page, 'data-control', null, 'touch')).toHaveLength(controls);
			expect(await cancelled(page, 'data-control', null, 'mouse')).toEqual([]);
			expect(await cancelled(page, 'data-control', null, 'key')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('leaves the right click of a computer as it was', async () => {
		const page = await openFixture('HoldScriptFixture', { width: 800, height: 700 });
		try {
			await page.raw.evaluate(() => addEventListener('contextmenu', (event) => ((window as unknown as { stopped: boolean }).stopped = event.defaultPrevented)));
			await page.raw.locator('[data-control="a link with the shape of a button"] a').click({ button: 'right' });
			expect(await page.raw.evaluate(() => (window as unknown as { stopped?: boolean }).stopped)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('still takes the person where it points when it is tapped', async () => {
		const page = await open();
		try {
			await page.raw.locator('[data-control="an icon button"] a').tap();
			await expect.poll(() => page.raw.evaluate(() => location.hash)).toBe('#a');
		} finally {
			await page.close();
		}
	});
});

describe('the components that draw links', () => {
	const dir = join(process.cwd(), 'components');
	const drawing = componentSources(process.cwd())
		.map(({ path }) => path)
		.filter((path) => path.endsWith('.svelte') && !/Fixture/.test(path) && /<a[\s>]|'a' :/.test(readFileSync(join(dir, path), 'utf8')));

	it('bring with them what stops that menu', () => {
		expect(drawing.length).toBeGreaterThan(10);
		expect(drawing.filter((path) => !/^\s*import '(\.\.?\/)+(shared\/)?hold\.js';/m.test(readFileSync(join(dir, path), 'utf8')))).toEqual([]);
	});
});
