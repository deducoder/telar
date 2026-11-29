import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';
import { fab } from './index.js';

afterAll(closeHarness);

describe('the floating button helper of telar/testing', () => {
	for (const href of ['', '#new']) {
		it(`says whether it is folded, as a ${href ? 'link' : 'button'}, with the test naming no class`, async () => {
			const page = await openFixture('FabFixture', { props: { href } });
			const create = fab(page.raw, 'Create');
			expect(await create.isFolded()).toBe(false);
			await page.scrollTo(600);
			await create.folded();
			expect(await create.isFolded()).toBe(true);
			await page.scrollTo(100);
			await create.unfolded();
			expect(await create.isFolded()).toBe(false);
			await page.close();
		});
	}

	it('taps the one of the page without being told its name', async () => {
		const page = await openFixture('FabFixture', { props: { href: '#new' } });
		await fab(page.raw).tap();
		expect(await page.raw.evaluate(() => location.hash)).toBe('#new');
		await page.close();
	});

	it('fails when it does not fold', async () => {
		const page = await openFixture('FabFixture');
		await expect(fab(page.raw, 'Create', { timeout: 500 }).folded()).rejects.toThrow('500ms');
		await page.close();
	});
});
