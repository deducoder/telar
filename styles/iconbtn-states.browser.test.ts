import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const VARIANTS = ['base', 'plain', 'plain-danger', 'danger', 'solid', 'float', 'primary'];

type Page = Awaited<ReturnType<typeof openFixture>>;

const open = (theme: (typeof behaviorThemes)[number]) => openFixture('IconButtonStatesFixture', { theme });

/** What a state of a button can change: its fill, the color of its icon and its size. */
const look = (page: Page, id: string) => page.style(`#${id}`, ['backgroundColor', 'color', 'transform']);

/** A color of Telar as this browser computes it. */
const paint = (page: Page, value: string) =>
	page.raw.evaluate((value) => {
		const probe = document.createElement('i');
		probe.style.color = value;
		document.querySelector('.telar')!.append(probe);
		const { color } = getComputedStyle(probe);
		probe.remove();
		return color;
	}, value);

/** Reads a button with the pointer over it, and takes the pointer away. */
async function under(page: Page, id: string) {
	await page.raw.hover(`#${id}`, { force: true });
	await page.raw.waitForTimeout(250);
	const found = await look(page, id);
	await page.raw.mouse.move(1, 1);
	await page.raw.waitForTimeout(250);
	return found;
}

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

	it('keeps the red of a plain danger one at rest, under a pointer and pressed, over a tint of that red', async () => {
		const page = await open(theme);
		try {
			const red = await paint(page, 'var(--danger)');
			const tint = (share: number) => paint(page, `color-mix(in srgb, var(--danger) ${share}%, transparent)`);
			expect((await look(page, 'plain-danger')).color).toBe(red);
			const over = await under(page, 'plain-danger');
			expect(over).toMatchObject({ color: red, backgroundColor: await tint(8) });
			expect(await held(page, 'plain-danger')).toMatchObject({ color: red, backgroundColor: await tint(16) });
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws a disabled solid one as a disabled primary button', async () => {
		const page = await open(theme);
		try {
			const { backgroundColor, color } = await look(page, 'text-primary-off');
			for (const one of ['solid-off', 'solid-offc']) expect(await look(page, one), one).toMatchObject({ backgroundColor, color });
		} finally {
			await page.close();
		}
	}, 60000);

	it('stays as it is under a pointer and pressed when disabled', async () => {
		const page = await open(theme);
		try {
			const changed: string[] = [];
			for (const one of VARIANTS.flatMap((name) => [`${name}-off`, `${name}-offc`])) {
				const rest = JSON.stringify(await look(page, one));
				if (JSON.stringify(await under(page, one)) !== rest) changed.push(`${one} under a pointer`);
				if (JSON.stringify(await held(page, one)) !== rest) changed.push(`${one} pressed`);
			}
			expect(changed).toEqual([]);
		} finally {
			await page.close();
		}
	}, 90000);

	it('stays as it is when a key presses it while busy', async () => {
		const page = await open(theme);
		try {
			const changed: string[] = [];
			for (const name of VARIANTS) {
				const one = `${name}-busy`;
				await page.raw.focus(`#${one}`);
				await page.raw.waitForTimeout(250);
				const rest = JSON.stringify(await look(page, one));
				await page.raw.keyboard.down('Space');
				await page.raw.waitForTimeout(250);
				// The key does press it: without this, a browser that ignores the key would pass without showing anything
				expect(await page.raw.evaluate((id) => document.getElementById(id)!.matches(':active'), one), one).toBe(true);
				if (JSON.stringify(await look(page, one)) !== rest) changed.push(one);
				await page.raw.keyboard.up('Space');
			}
			expect(changed).toEqual([]);
		} finally {
			await page.close();
		}
	}, 90000);

	it('draws the ring of one filled with the accent in the accent, as the primary button does', async () => {
		const page = await open(theme);
		try {
			const accent = await paint(page, 'var(--accent)');
			const ring = async (id: string) => {
				await page.raw.evaluate((id) => document.getElementById(id)!.classList.add('is-focus'), id);
				return (await page.style(`#${id}`, ['outlineColor'])).outlineColor;
			};
			for (const one of ['solid', 'primary']) expect(await ring(one), one).toBe(accent);
		} finally {
			await page.close();
		}
	}, 60000);
});
