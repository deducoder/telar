import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';
import { tabBar } from './index.js';

afterAll(closeHarness);

describe('the tab bar helper of @deducoder/telar/testing', () => {
	for (const width of [360, 800]) {
		it(`says which tab is the current one and goes to another by its name, ${width} px wide`, async () => {
			const page = await openFixture('TabBarHelperFixture', { width });
			const bar = tabBar(page.raw, 'Sections');
			expect(await bar.current()).toBe('Home');
			await bar.go('Orders');
			expect(await bar.current()).toBe('Orders');
			expect(await bar.tab('Orders').getAttribute('aria-current')).toBe('page');
			expect(await bar.tab('Home').getAttribute('aria-current')).toBeNull();
			await page.close();
		});
	}
});
