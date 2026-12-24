import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

describe('Tabs, as a screen reader finds them', () => {
	it('are a list of tabs with its name, the chosen one said, and each content named by its tab', async () => {
		const page = await openFixture('TabsFixture', { ...phone, reducedMotion: true });
		try {
			const list = page.raw.getByRole('tablist', { name: 'Detalle del proyecto' });
			expect(await list.getByRole('tab').allTextContents()).toEqual(['Resumen', 'Archivos', 'Notas']);
			expect(await page.raw.getByRole('tabpanel').count()).toBe(1);
			expect(await page.raw.getByRole('tabpanel', { name: 'Resumen' }).textContent()).toContain('Lo principal');
			await list.getByRole('tab', { name: 'Archivos' }).click();
			await page.raw.getByRole('tabpanel', { name: 'Archivos' }).waitFor();
			expect(await list.getByRole('tab', { selected: true }).textContent()).toBe('Archivos');
			expect(await page.raw.getByRole('tabpanel').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('Tabs with the keyboard', () => {
	const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.textContent!.trim());
	const chosen = (page: FixturePage) => page.raw.getByRole('tab', { selected: true }).textContent();
	const seen = async (page: FixturePage, name: string) => {
		await page.raw.getByRole('tabpanel', { name }).waitFor();
		expect(await page.raw.getByRole('tabpanel').count()).toBe(1);
	};
	const open = (props: Record<string, string> = {}) => openFixture('TabsFixture', { ...phone, reducedMotion: true, props });

	it('go from one to the next with the arrows, around the ends, and to the ends with Home and End, showing the content of each', async () => {
		const page = await open();
		try {
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('Resumen');
			for (const [key, name] of [
				['ArrowRight', 'Archivos'],
				['ArrowRight', 'Notas'],
				['ArrowRight', 'Resumen'],
				['ArrowLeft', 'Notas'],
				['ArrowLeft', 'Archivos'],
				['Home', 'Resumen'],
				['End', 'Notas']
			]) {
				await page.raw.keyboard.press(key);
				expect(await focused(page), key).toBe(name);
				expect(await chosen(page), key).toBe(name);
				await seen(page, name);
			}
			expect(await page.raw.textContent('#said')).toBe('1202102');
		} finally {
			await page.close();
		}
	});

	it('leave the up and down arrows, and the arrows with another key held, to the page', async () => {
		const page = await open();
		try {
			await page.raw.keyboard.press('Tab');
			for (const key of ['ArrowDown', 'ArrowUp', 'Control+ArrowRight', 'Shift+ArrowRight']) {
				await page.raw.keyboard.press(key);
				expect(await chosen(page), key).toBe('Resumen');
			}
		} finally {
			await page.close();
		}
	});

	it('are one stop: from the chosen tab, Tab goes to its content, and then to what can be focused in it', async () => {
		const page = await open();
		try {
			await page.raw.keyboard.press('Tab');
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('role'))).toBe('tabpanel');
			await page.raw.keyboard.press('Shift+Tab');
			expect(await focused(page)).toBe('Resumen');
			await page.raw.keyboard.press('ArrowRight');
			await seen(page, 'Archivos');
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toContain('Tres archivos');
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('plano');
		} finally {
			await page.close();
		}
	});

	it('reach a content that lost what could be focused in it while it was seen', async () => {
		const page = await open({ current: '1' });
		try {
			await page.raw.evaluate(() => document.getElementById('empty')!.click());
			await page.raw.getByText('Ya no hay archivos.').waitFor();
			await page.raw.keyboard.press('Tab');
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('Ya no hay archivos.');
		} finally {
			await page.close();
		}
	});
});

describe('Tabs on a narrow phone', () => {
	const look = (page: FixturePage) =>
		page.raw.evaluate(() => {
			const seg = document.querySelector<HTMLElement>('.t-seg')!;
			const strip = seg.parentElement!;
			const box = strip.getBoundingClientRect();
			const tabs = [...seg.querySelectorAll<HTMLElement>('[role="tab"]')];
			const chosen = seg.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
			return {
				cut: tabs.filter((tab) => tab.scrollWidth > tab.clientWidth || getComputedStyle(tab).whiteSpace !== 'nowrap').map((tab) => tab.textContent),
				heights: [...new Set(tabs.map((tab) => tab.offsetHeight))],
				widths: new Set(tabs.map((tab) => Math.round(tab.getBoundingClientRect().width))).size,
				scrolls: strip.scrollWidth > strip.clientWidth && getComputedStyle(strip).overflowX === 'auto',
				inView: chosen.left >= box.left - 1 && chosen.right <= box.right + 1,
				page: document.documentElement.scrollWidth <= innerWidth,
				wide: seg.offsetWidth
			};
		});
	const open = (props: Record<string, string>) => openFixture('TabsFixture', { width: 320, height: 640, touch: true, reducedMotion: true, props });

	it('that do not fit stay whole in one line that scrolls sideways, with the chosen one in view and no change of size', async () => {
		const page = await open({ words: 'long', current: '3' });
		try {
			await page.raw.evaluate(() => document.fonts.ready);
			const last = await look(page);
			expect(last).toMatchObject({ cut: [], heights: [40], widths: 1, scrolls: true, inView: true, page: true });
			await page.raw.keyboard.press('Tab');
			for (const key of ['Home', 'ArrowRight', 'ArrowRight']) {
				await page.raw.keyboard.press(key);
				await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
				expect(await look(page), key).toEqual(last);
			}
		} finally {
			await page.close();
		}
	});

	it('that fit share the width and do not scroll', async () => {
		const page = await open({});
		try {
			await page.raw.evaluate(() => document.fonts.ready);
			expect(await look(page)).toMatchObject({ cut: [], heights: [40], widths: 1, scrolls: false, page: true, wide: 288 });
		} finally {
			await page.close();
		}
	});
});
