import type { Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openManual } from '../browser/harness';
import { apart } from './manual/states/apart';
import { families, pieces } from './manual/states/pieces';
import { stateNames, states } from './manual/states/states';

afterAll(closeHarness);

const desk = { width: 1280, height: 900 };

/** Goes to a piece with the `Select` of the page. */
async function choose(page: Page, key: string) {
	const section = page.locator('[data-section="pieces"]');
	await section.locator('.choose select').selectOption(key);
	await section.locator(`[data-piece="${key}"]`).waitFor();
	// The class of a state is put as the piece is drawn, and its change is a transition
	await page.waitForFunction(atRest);
	return section;
}

/** How everything inside a box looks: what it changes from one state to another. */
const looks = (page: Page, selector: string) =>
	page.locator(selector).evaluate((box) =>
		[box, ...box.querySelectorAll('*')]
			.map((node) => {
				const now = getComputedStyle(node);
				const after = getComputedStyle(node, '::after');
				const ring = now.outlineStyle === 'none' || now.outlineWidth === '0px' ? '' : [now.outlineColor, now.outlineOffset];
				return [now.backgroundColor, now.color, now.opacity, now.boxShadow, now.transform, now.scale, now.filter, now.borderColor, now.textDecorationColor, ring, after.transform, after.borderColor, after.boxShadow, node.childElementCount ? '' : node.textContent].join(' ');
			})
			.join('\n')
	);

describe('the page of the states', () => {
	it('tells the ten states in order, each drawn, with what it means and what it changes', async () => {
		const page = await openManual('foundations/states', { ...desk, theme: 'light' });
		try {
			const rows = page.raw.locator('[data-section="list"] [data-state]');
			expect(await rows.evaluateAll((all) => all.map((one) => one.getAttribute('data-state')))).toEqual([...stateNames]);
			for (const [at, name] of stateNames.entries()) {
				expect(await rows.nth(at).locator('.said > *').allTextContents(), name).toEqual([name, states[name].means, states[name].changes]);
				expect((await rows.nth(at).locator('[data-held] :is(button, input)').first().boundingBox())!.width, name).toBeGreaterThan(20);
			}
		} finally {
			await page.close();
		}
	});

	it('draws what wins when two meet as the one that wins, and what adds up as neither of them', async () => {
		const page = await openManual('foundations/states', { ...desk, theme: 'light' });
		try {
			const pairs = page.raw.locator('[data-pair]');
			expect(await pairs.count()).toBe(6);
			for (let at = 0; at < 6; at++) {
				const pair = (await pairs.nth(at).getAttribute('data-pair'))!;
				const wins = await pairs.nth(at).getAttribute('data-wins');
				const seen = (one: number) => looks(page.raw, `[data-pair="${pair}"] .one:nth-child(${one}) [data-held]`);
				// What waits shows it a moment after
				if (wins) await expect.poll(async () => (await seen(3)) === (await seen(pair.startsWith(wins) ? 1 : 2)), { message: pair }).toBe(true);
				await page.raw.waitForFunction(atRest);
				expect(await seen(wins && !pair.startsWith(wins) ? 1 : 2), pair).not.toBe(await seen(3));
				if (!wins) expect(await seen(1), pair).not.toBe(await seen(3));
			}
			expect(await page.raw.locator('[data-order] b').allTextContents()).toEqual(['Apagado > Esperando > Presionado > Señalado', 'Error > Revisando > Comprobado']);
		} finally {
			await page.close();
		}
	});

	it('is one step away from every page that draws states, from Accessibility and from Statuses', async () => {
		const page = await openManual('foundations/states', desk);
		try {
			const paths = [...new Set(Object.values(pieces).flatMap(({ file, path }) => (file ? [path] : []))), 'components/action-bar', 'components/app-bar', 'foundations/accessibility', 'foundations/statuses'];
			for (const path of paths) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&#]*.*$/, `doc=${path}`));
				const link = page.raw.locator('main .see a[href*="doc=foundations/states"]');
				await link.first().waitFor({ timeout: 10000 });
				expect(await link.count(), path).toBeGreaterThan(0);
			}
			await page.raw.locator('main .see a[href*="doc=foundations/states"]').first().click();
			await page.raw.locator('main h1', { hasText: 'States' }).waitFor();
		} finally {
			await page.close();
		}
	}, 90000);

	for (const family of families) {
		it(`shows each piece of ${family.name} in the states it has, and says which do not apply`, async () => {
			const page = await openManual('foundations/states', { ...desk, theme: 'light' });
			try {
				const wrong: string[] = [];
				for (const [key, piece] of Object.entries(family.pieces)) {
					const section = await choose(page.raw, key);
					const boxes = section.locator('[data-piece] > li');
					expect(await boxes.locator('> b').allTextContents(), key).toEqual([...stateNames]);
					const rest = await looks(page.raw, '[data-piece] [data-state="Reposo"] .place');
					for (const name of stateNames.slice(1)) {
						const box = section.locator(`[data-state="${name}"]`);
						if (!(await box.locator('[data-held]').count())) {
							expect(await box.locator('.place').textContent(), `${key} ${name}`).toBe('No aplica');
							continue;
						}
						if ((await looks(page.raw, `[data-piece] [data-state="${name}"] .place`)) === rest) wrong.push(`${key}: ${name} looks as at rest`);
					}
					expect(await section.locator('.choose a').getAttribute('href'), key).toContain(piece.path);
					expect(await section.locator('[data-differs] p').allTextContents(), key).toEqual(apart.filter((one) => one.pieces.includes(key)).map((one) => `${one.what} ${one.why}`));
				}
				expect(wrong).toEqual([]);
			} finally {
				await page.close();
			}
		}, 60000);
	}
});
