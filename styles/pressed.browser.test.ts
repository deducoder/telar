import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const LINKS = ['row', 'photo'];
const NEUTRAL_FILLS = ['row', 'photo', 'choice', 'pill', 'tile', 'upload', 'iconbtn'];

/** Background, text decoration and tap highlight of an element, at rest. */
const rest = (id: string) => `(() => {
	const style = getComputedStyle(document.getElementById('${id}'));
	return { background: style.backgroundColor, underline: style.textDecorationLine, color: style.color,
		tap: style.getPropertyValue('-webkit-tap-highlight-color'),
		transform: style.transform, shadow: style.boxShadow };
})()`;

/** The transform of a piece held down with the mouse, once its press has settled. */
const pressed = async (page: Awaited<ReturnType<typeof openFixture>>, id: string) => {
	const box = await page.rect(`#${id}`);
	await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
	await page.raw.mouse.down();
	await page.raw.waitForTimeout(260);
	const { transform } = await page.evaluate<{ transform: string }>(rest(id));
	await page.raw.mouse.up();
	return transform;
};

describe('pressed state of every tappable piece', () => {
	for (const theme of behaviorThemes) {
		it(`shows link rows and photo cards in the text color with no underline (${theme})`, async () => {
			const page = await openFixture('PressedFixture', { theme });
			try {
				const text = await page.evaluate<string>(`getComputedStyle(document.querySelector('.telar')).color`);
				for (const id of LINKS) {
					const style = await page.evaluate<{ underline: string; color: string }>(rest(id));
					expect(style.underline, `${id} underline`).toBe('none');
					expect(style.color, `${id} color`).toBe(text);
				}
			} finally {
				await page.close();
			}
		});

		it(`paints no browser tap highlight (${theme})`, async () => {
			const page = await openFixture('PressedFixture', { theme });
			try {
				const style = await page.evaluate<{ tap: string }>(rest('row'));
				expect(style.tap.replace(/\s/g, '')).toMatch(/^(transparent|rgba\(0,0,0,0\))$/);
			} finally {
				await page.close();
			}
		});

		it(`changes the fill when a tappable piece is pressed (${theme})`, async () => {
			const page = await openFixture('PressedFixture', { theme });
			try {
				for (const id of NEUTRAL_FILLS) {
					const before = (await page.evaluate<{ background: string }>(rest(id))).background;
					const box = await page.rect(`#${id}`);
					await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
					await page.raw.mouse.down();
					await page.raw.waitForTimeout(260);
					const pressed = (await page.evaluate<{ background: string }>(rest(id))).background;
					await page.raw.mouse.up();
					expect(pressed, `${id} pressed`).not.toBe(before);
				}
			} finally {
				await page.close();
			}
		});

		it(`sinks the swatch to press-scale like a button and marks the transparent pieces when pressed (${theme})`, async () => {
			const page = await openFixture('PressedFixture', { theme });
			try {
				const scale = (await page.variable('.telar', '--press-scale')).trim();
				expect(await pressed(page, 'swatch')).toBe(`matrix(${scale}, 0, 0, ${scale}, 0, 0)`);
				expect(await pressed(page, 'swatch')).toBe(await pressed(page, 'iconbtn'));

				const notice = await page.rect('#notice');
				const before = (await page.evaluate<{ shadow: string }>(rest('notice'))).shadow;
				await page.raw.mouse.move(notice.left + notice.width / 2, notice.top + notice.height / 2);
				await page.raw.mouse.down();
				await page.raw.waitForTimeout(260);
				const after = (await page.evaluate<{ shadow: string }>(rest('notice'))).shadow;
				await page.raw.mouse.up();
				expect(after).not.toBe(before);
			} finally {
				await page.close();
			}
		});

		it(`raises the veil of a tonal button to 11% on hover and 17% when pressed (${theme})`, async () => {
			const page = await openFixture('PressedFixture', { theme });
			try {
				const percents = await page.evaluate<string[]>(`(() => {
					const found = [];
					const flat = (list) => [...list].flatMap((rule) => (rule.media ? flat(rule.cssRules) : [rule]));
					// The sheet of the fonts comes from another origin: its rules cannot be read, and they are not Telar's
					const readable = (sheet) => { try { return !!sheet.cssRules; } catch { return false; } };
					for (const sheet of [...document.styleSheets].filter(readable)) for (const rule of flat(sheet.cssRules)) {
						const text = rule.cssText;
						if (/^\\.t-iconbtn:(hover|active)/.test(text)) found.push(text.match(/surface-alt\\)? (\\d+)%|(\\d+)%/)?.[0] ?? '');
					}
					return found;
				})()`);
				expect(percents.join(' ')).toContain('11%');
				expect(percents.join(' ')).toContain('17%');
				expect(percents.join(' ')).not.toContain('76%');
			} finally {
				await page.close();
			}
		});
	}
});

describe('pressed state with reduced motion', () => {
	it('does not sink the swatch, like a button', async () => {
		const page = await openFixture('PressedFixture', { reducedMotion: true });
		try {
			expect(await pressed(page, 'swatch')).toBe('none');
			expect(await pressed(page, 'iconbtn')).toBe('none');
		} finally {
			await page.close();
		}
	});
});
