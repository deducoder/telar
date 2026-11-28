import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const VARIANTS = ['base', 'plain', 'plain-danger', 'danger', 'solid', 'float', 'primary'];

type Page = Awaited<ReturnType<typeof openFixture>>;

const open = (theme: (typeof behaviorThemes)[number]) => openFixture('IconButtonStatesFixture', { theme });

/** What a state of a button can change: its fill, the color of its icon and its size. */
const look = (page: Page, id: string) => page.style(`#${id}`, ['backgroundColor', 'color', 'transform']);

/** Reads a button while the mouse holds it down, and lets go away from it so nothing is clicked. */
async function held(page: Page, id: string) {
	const box = await page.rect(`#${id}`);
	await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
	await page.raw.mouse.down();
	await page.raw.waitForTimeout(250);
	const found = await look(page, id);
	await page.raw.mouse.move(1, 1);
	await page.raw.mouse.up();
	await page.raw.waitForTimeout(250);
	return found;
}

describe.each(behaviorThemes)('the states of an icon button in the %s theme', (theme) => {
	it('shrinks when pressed as a text button does', async () => {
		const page = await open(theme);
		try {
			const text = (await held(page, 'text')).transform;
			expect(text).toBe('matrix(0.97, 0, 0, 0.97, 0, 0)');
			for (const one of VARIANTS) expect((await held(page, one)).transform, one).toBe(text);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps its size when pressed with less motion', async () => {
		const page = await open(theme);
		try {
			await page.raw.emulateMedia({ reducedMotion: 'reduce' });
			for (const one of ['text', ...VARIANTS]) expect((await held(page, one)).transform, one).toBe('none');
		} finally {
			await page.close();
		}
	}, 60000);
});
