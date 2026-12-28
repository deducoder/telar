// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import AvatarFixture from '../../../tests/browser/fixtures/AvatarFixture.svelte';
import { servePhotos } from '../../../tests/browser/photos';

afterAll(closeHarness);

/** What the server draws, before any script. */
const draw = (given: object) => render(AvatarFixture, { props: { given: JSON.stringify(given) } }).body;

/** The page as the server drew it, that wakes up once its photo has loaded or failed; `kept` says whether the photo is still the one that was drawn. */
async function wake(given: object) {
	const page = await openFixture('AvatarHydrateFixture', { prepare: servePhotos });
	const kept = await page.raw.evaluate(([body, given]) => (window as unknown as { hydrated: (body: string, given: string) => Promise<boolean> }).hydrated(body, given), [draw(given), JSON.stringify(given)] as const);
	return { page, kept };
}

describe('Avatar drawn by the server', () => {
	it('has the same letters, and its photo in sight with nothing that hides it without a script', () => {
		expect(draw({ name: 'O\u0301scar Niño' })).toContain('>ÓN<');
		const photo = /<img[^>]*>/.exec(draw({ src: '/photos/wide.svg' }))![0];
		expect(photo).toContain('src="/photos/wide.svg"');
		expect(photo).not.toContain('class');
	});

	it('knows a photo that was already there when the page woke up', async () => {
		const { page, kept } = await wake({ src: '/photos/clear.svg' });
		try {
			expect(kept).toBe(true);
			await page.raw.locator('.t-avatar>img.is-in').waitFor();
			await page.settled();
			expect(await page.style('.t-avatar>img', ['opacity'])).toEqual({ opacity: '1' });
			expect(await page.style('.t-avatar>span', ['opacity'])).toEqual({ opacity: '0' });
		} finally {
			await page.close();
		}
	});

	it('knows one that had already failed', async () => {
		const { page } = await wake({ src: '/photos/broken.svg' });
		try {
			await page.raw.locator('.t-avatar>img').waitFor({ state: 'detached' });
			expect(await page.raw.locator('.t-avatar').innerText()).toBe('AR');
		} finally {
			await page.close();
		}
	});
});
