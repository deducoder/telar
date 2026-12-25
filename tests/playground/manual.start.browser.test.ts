import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
const DESKTOP = { width: 1440, height: 900, touch: false };

describe('the home of the manual (TELAR-277)', () => {
	it('says what Telar is and then, each under its title, where it comes from, what it is for, how to install it and how to use it', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			expect(await page.raw.textContent('main .lead')).toContain('Telar es un sistema de diseño');
			// What is read under each title, up to the next one
			const topics = await page.raw.evaluate(() =>
				[...document.querySelectorAll('main h2')].map((title) => {
					let told = '';
					for (let next = title.nextElementSibling; next && next.tagName !== 'H2'; next = next.nextElementSibling) told += ` ${next.textContent}`;
					return [title.textContent, told] as const;
				})
			);
			expect(topics.map(([title]) => title)).toEqual(['Origin', 'Purpose', 'Install', 'Use']);
			const [origin, purpose, install, use] = topics.map(([, told]) => told);
			expect(origin).toContain('la urdimbre');
			expect(purpose).toContain('Telar reúne las piezas y reglas ya decididas');
			expect(install).toContain('npm install @deducoder/telar@');
			expect(use).toContain('@import "@deducoder/telar/telar.css";');
		} finally {
			await page.close();
		}
	}, 60000);

	it('lists those topics in "En esta página", and on a phone they fit without sliding sideways', async () => {
		const wide = await openManual('start', DESKTOP);
		try {
			const rail = wide.raw.locator('aside');
			await rail.getByText('Origin').waitFor();
			expect((await rail.getByRole('link').allTextContents()).map((one) => one.trim())).toEqual(['Origin', 'Purpose', 'Install', 'Use']);
		} finally {
			await wide.close();
		}
		const phone = await openManual('start', PHONE);
		try {
			expect(await phone.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await phone.close();
		}
	}, 120000);
});
