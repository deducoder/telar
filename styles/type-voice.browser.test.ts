import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

/** The interface scale of the manual, as `tokens/tokens.json` writes it. */
const scale: { name: string; family: string; fontSize: string; lineHeight: string; fontWeight: number }[] = JSON.parse(readFileSync(new URL('../tokens/tokens.json', import.meta.url), 'utf8')).type.interface;

/** The voice each element is set in: which of the two font variables its first family is, its weight and its size over its line. */
const voices = (page: FixturePage, ids: string[]) =>
	page.raw.evaluate((list) => {
		const first = (stack: string) => stack.split(',')[0].trim().replace(/^["']|["']$/g, '');
		const root = getComputedStyle(document.querySelector('.telar')!);
		const [title, text] = ['--font-title', '--font-text'].map((name) => first(root.getPropertyValue(name)));
		return Object.fromEntries(
			list.map((id) => {
				const style = getComputedStyle(document.getElementById(id)!);
				const family = first(style.fontFamily);
				return [id, `${family === title ? 'title' : family === text ? 'text' : family} ${style.fontWeight} ${style.fontSize}/${style.lineHeight}`];
			})
		);
	}, ids);

const all = (ids: string[], voice: string) => Object.fromEntries(ids.map((id) => [id, voice]));

for (const theme of behaviorThemes) {
	describe(`the voice of each text (${theme})`, () => {
		const read = async (ids: string[]) => {
			const page = await openFixture('TypeVoiceFixture', { theme, width: 390, height: 900 });
			try {
				return await voices(page, ids);
			} finally {
				await page.close();
			}
		};

		it('sets the title of a screen, a sheet, a dialog and an empty screen in the voice of titles', async () => {
			const titles = ['pagehead', 'apphead', 'deskhead', 'sechead-view', 'sheet', 'sidepanel', 'dialog', 'empty', 'statehead', 'flowhead'];
			for (const [id, voice] of Object.entries(await read(titles))) expect(voice, id).toMatch(/^title 400 /);
		});

		it('sets the name of the brand in the voice of titles, also where it is a link', async () => {
			for (const [id, voice] of Object.entries(await read(['ident', 'topbar', 'sidenav', 'footbrand']))) expect(voice, id).toMatch(/^title 400 /);
		});

		it('sets the title of a section and of a group of options in sans 500, at 18/26', async () => {
			const ids = ['section', 'sectionhead', 'legend', 'legal'];
			expect(await read(ids)).toEqual(all(ids, 'text 500 18px/26px'));
		});

		it('sets the title of a card and of what unfolds in sans 500, at 16/24', async () => {
			const ids = ['card', 'cardact', 'reward', 'disclosure'];
			expect(await read(ids)).toEqual(all(ids, 'text 500 16px/24px'));
		});

		it('sets the date of the week view in sans 500, at 18/26', async () => {
			expect(await read(['weekdate'])).toEqual({ weekdate: 'text 500 18px/26px' });
		});

		it('sets the paragraphs of a card, a status, a welcome, an identity and a footer in sans, at 16/24', async () => {
			const ids = ['card-p', 'statehead-p', 'flowhead-p', 'ident-p', 'about'];
			expect(await read(ids)).toEqual(all(ids, 'text 400 16px/24px'));
		});

		it('keeps the group-title of the type scale as the title of a section is set', async () => {
			const style = scale.find((one) => one.name === 'group-title')!;
			const voice = `${style.family.replace('font-', '')} ${style.fontWeight} ${style.fontSize}/${style.lineHeight}`;
			expect(await read(['section'])).toEqual({ section: voice });
		});
	});
}
