import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = (props: Record<string, string> = {}, width = 390) => openFixture('StepsFixture', { width, height: 844, theme: behaviorThemes[0], props });

/** What each step looks like: the color of its symbol, its name and its line, by their tokens. */
const read = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const root = document.querySelector('.telar')!;
		const names = new Map<string, string>();
		for (const token of ['--text', '--text-muted', '--line', '--info', '--success', '--danger', '--warning']) {
			const probe = document.createElement('i');
			probe.style.color = `var(${token})`;
			root.append(probe);
			names.set(getComputedStyle(probe).color, token.slice(2));
			probe.remove();
		}
		return [...document.querySelectorAll<HTMLElement>('.t-steps > li')].map((step) => {
			const symbol = step.querySelector('.t-step-sym');
			const name = getComputedStyle(step.querySelector('b') ?? step);
			const fill = getComputedStyle(step, '::after');
			const shown = fill.display !== 'none' && fill.content !== 'none';
			return {
				symbol: symbol ? `${names.get(getComputedStyle(symbol).color)} ${symbol.getBoundingClientRect().width}x${symbol.getBoundingClientRect().height}` : undefined,
				name: `${names.get(name.color)} ${name.fontWeight}`,
				// The clip of the fill leaves all of it or none
				line: !shown ? undefined : /^inset\(0(px|%)? round/.test(fill.clipPath) ? names.get(fill.backgroundColor) : 'empty'
			};
		});
	});

describe('Steps in vertical', () => {
	it('draws a symbol of 24 in the tone of each step and fills in the line under the ones done', async () => {
		const page = await open({ statuses: 'done,running,waiting,scheduled' });
		try {
			expect(await read(page)).toEqual([
				{ symbol: 'info 24x24', name: 'text 400', line: 'info' },
				{ symbol: 'info 24x24', name: 'text 500', line: 'empty' },
				{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: 'empty' },
				{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: undefined }
			]);
		} finally {
			await page.close();
		}
	});

	it('is success as a whole when all its steps are done, also with only one', async () => {
		for (const count of [4, 1]) {
			const page = await open({ statuses: Array(count).fill('done').join() });
			try {
				const found = await read(page);
				expect(found).toEqual(found.map((_, i) => ({ symbol: 'success 24x24', name: 'text 400', line: i < count - 1 ? 'success' : undefined })));
				expect(found.length).toBe(count);
			} finally {
				await page.close();
			}
		}
	});

	it('keeps the color only in the step that stopped it: danger if it failed, warning if it has one, none if it is paused', async () => {
		for (const [status, tone, name] of [['failed', 'danger', 'danger'], ['attention', 'warning', 'warning'], ['paused', 'text-muted', 'text']]) {
			const page = await open({ statuses: `done,${status},waiting,waiting` });
			try {
				expect(await read(page), status).toEqual([
					{ symbol: 'text-muted 24x24', name: 'text 400', line: 'text-muted' },
					{ symbol: `${tone} 24x24`, name: `${name} 500`, line: 'empty' },
					{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: 'empty' },
					{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: undefined }
				]);
			} finally {
				await page.close();
			}
		}
	});

	it('puts the name 12 beside the symbol, its detail under it and the line in the middle of the symbols, 4 apart from them', async () => {
		const page = await open({ details: 'Lunes 14 de diciembre|Tarda de 2 a 3 días||' });
		try {
			const at = await page.raw.evaluate(() => {
				const box = (el: Element) => el.getBoundingClientRect();
				const [first, second] = document.querySelectorAll('.t-steps > li');
				const line = getComputedStyle(first, '::before');
				const symbol = box(first.querySelector('.t-step-sym')!);
				return {
					name: box(first.querySelector('b')!).left - symbol.right,
					detail: box(first.querySelector('small')!).top - box(first.querySelector('b')!).bottom,
					step: box(second).top - box(first).top,
					line: [line.left, line.width, line.top, line.height]
				};
			});
			expect(at).toEqual({ name: 12, detail: 0, step: 62, line: ['11px', '2px', '28px', '30px'] });
		} finally {
			await page.close();
		}
	});
});
