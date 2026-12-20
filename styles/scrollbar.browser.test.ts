import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** How a box draws its scrollbar, and the `--line-strong` of the theme it is in, as a color. */
const bar = (id: string) => `(() => {
	const box = document.getElementById('${id}');
	const probe = box.appendChild(document.createElement('i'));
	probe.style.color = 'var(--line-strong)';
	const line = getComputedStyle(probe).color;
	probe.remove();
	const style = getComputedStyle(box);
	return { width: style.scrollbarWidth, color: style.scrollbarColor, line, overflows: box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth };
})()`;

type Bar = { width: string; color: string; line: string; overflows: boolean };

describe('the scrollbar of a box of Telar', () => {
	it('is thin, with its thumb in the line-strong of its theme over a clear track, in light and in dark', async () => {
		const page = await openFixture('ScrollbarFixture');
		try {
			const light = (await page.raw.evaluate(bar('box-light'))) as Bar;
			const dark = (await page.raw.evaluate(bar('box-dark'))) as Bar;
			for (const [mode, seen] of [['light', light], ['dark', dark]] as const) {
				expect(seen.overflows, mode).toBe(true);
				expect(seen.width, mode).toBe('thin');
				expect(seen.color, mode).toBe(`${seen.line} rgba(0, 0, 0, 0)`);
			}
			expect(dark.line).not.toBe(light.line);
		} finally {
			await page.close();
		}
	});

	it('stays hidden in a row that hides it, as the pills that scroll', async () => {
		const page = await openFixture('ScrollbarFixture');
		try {
			const pills = (await page.raw.evaluate(bar('pills'))) as Bar;
			expect(pills.overflows).toBe(true);
			expect(pills.width).toBe('none');
		} finally {
			await page.close();
		}
	});
});
