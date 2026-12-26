import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { dates, releases } from './manual/releases';

afterAll(closeHarness);

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844, touch: true };

describe('what is new, at the end of the Start page', () => {
	it('shows each version with its date or that it is not released yet, its number, its title and its summary', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			const list = page.raw.locator('[data-releases]');
			await list.waitFor();
			expect(await page.raw.locator('main h2').last().textContent()).toBe('What’s new');
			const shown = await list.locator('li').evaluateAll((items) => items.map((item) => ['[data-when]', '[data-version]', 'a', 'p'].map((part) => item.querySelector(part)!.textContent)));
			const when = (date?: string) => (date ? `${Number(date.slice(8))} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}` : 'Por publicar');
			expect(shown).toEqual(releases.map((one) => [when(dates[`v${one.version}`]), `v${one.version}`, one.title, one.summary]));
			expect(await list.locator('time').evaluateAll((times) => times.map((time) => time.getAttribute('datetime')))).toEqual(releases.flatMap((one) => dates[`v${one.version}`] ?? []));
		} finally {
			await page.close();
		}
	});

	it('opens each version in Changes, at its section, and all of them from the link at the end', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			const list = page.raw.locator('[data-releases]');
			await list.waitFor();
			const links = await list.locator('a').evaluateAll((all) => all.map((one) => one.getAttribute('href')!));
			for (const [at, link] of links.entries()) {
				await list.locator('a').nth(at).click();
				const [, id] = link.split('#');
				await page.raw.locator(`h2[id="${id}"]`).waitFor();
				const version = `v${releases[at].version}`;
				expect(await page.raw.locator(`h2[id="${id}"]`).textContent()).toBe(dates[version] ? version : 'Unreleased');
				await expect.poll(() => page.raw.locator(`h2[id="${id}"]`).evaluate((one) => one.getBoundingClientRect().top)).toBeLessThan(DESKTOP.height / 2);
				await page.raw.goBack();
				await list.waitFor();
			}
			await page.raw.getByRole('link', { name: 'Ver todas las versiones' }).click();
			await page.raw.locator('[data-changelog]').waitFor();
			expect(await page.raw.evaluate(() => [location.search, location.hash])).toEqual(['?doc=foundations/changes', '']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('puts the date beside the version, and over it on a phone, with a title that is easy to touch and nothing out of the screen', async () => {
		for (const [size, beside] of [[DESKTOP, true], [PHONE, false]] as const) {
			const page = await openManual('start', size);
			try {
				const list = page.raw.locator('[data-releases]');
				await list.waitFor();
				const rows = await list.locator('li').evaluateAll((items) =>
					items.map((item) => {
						const [when, version, title] = ['[data-when]', '[data-version]', 'a'].map((part) => item.querySelector(part)!.getBoundingClientRect());
						return { beside: when.right <= version.left && when.top === version.top, over: when.bottom <= version.top && when.left === version.left, title: title.height };
					})
				);
				for (const row of rows) expect(row).toEqual({ beside, over: !beside, title: expect.any(Number) });
				for (const row of rows) expect(row.title).toBeGreaterThanOrEqual(40);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}
	});
});
