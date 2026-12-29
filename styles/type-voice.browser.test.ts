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

/** The voices of what a product writes, added to the page with its own styles. */
async function written(theme: string, html: string, width = 390): Promise<Record<string, string>> {
	const page = await openFixture('TypeVoiceFixture', { theme, width, height: 900 });
	try {
		const ids = await page.raw.evaluate((code) => {
			const box = document.createElement('div');
			box.innerHTML = code;
			document.querySelector('.telar')!.append(box);
			return [...box.querySelectorAll('[id]')].map((one) => one.id);
		}, html);
		return await voices(page, ids);
	} finally {
		await page.close();
	}
}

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
			const titles = ['pagehead', 'apphead', 'deskhead', 'sheet', 'sidepanel', 'dialog', 'empty', 'statehead', 'flowhead'];
			for (const [id, voice] of Object.entries(await read(titles))) expect(voice, id).toMatch(/^title 400 /);
		});

		it('sets the title of what opens, a sheet, a side panel or a dialog, and of an empty screen at 22/28', async () => {
			const ids = ['sheet', 'sheet-zones', 'sidepanel', 'sidepanel-zones', 'dialog', 'dialog-zones', 'empty'];
			expect(await read(ids)).toEqual(all(ids, 'title 400 22px/28px'));
		});

		it('sets the text under the title of a sheet, a side panel, a dialog or an empty screen in sans, at 15/22, the status of a sheet with it', async () => {
			const ids = ['under-sheet', 'under-sheet-status', 'under-sheet-rest', 'under-sheet-zones', 'under-sidepanel', 'under-sidepanel-zones', 'under-dialog', 'under-dialog-zones', 'under-question', 'under-empty'];
			expect(await read(ids)).toEqual(all(ids, 'text 400 15px/22px'));
			// What a dialog that asks nothing holds is its content, not a text under its title
			expect(await read(['task'])).toEqual({ task: 'text 400 16px/24px' });
		});

		it('sets the status under the title of a side panel or a dialog as in a sheet, at 15/22, alone or in a line with more', async () => {
			const ids = ['under-sidepanel-status', 'under-sidepanel-line', 'under-sidepanel-line-status', 'under-dialog-status', 'after-sidepanel-head', 'after-view-head'];
			const page = await openFixture('TypeVoiceFixture', { theme, width: 390, height: 900 });
			try {
				expect(await voices(page, ids)).toEqual(all(ids, 'text 400 15px/22px'));
				for (const id of ids) expect((await page.rect(`#${id}`)).height, id).toBe(22);
				// A status in what the panel holds is a detail as anywhere
				expect(await voices(page, ['inside-sidepanel'])).toEqual({ 'inside-sidepanel': 'text 400 13px/18px' });
			} finally {
				await page.close();
			}
		});

		it('sets the title of a result and of a profile at 32/40 in the frame of a computer, where the title of a screen is, and at 28/36 anywhere else', async () => {
			for (const width of [390, 1023, 1024]) {
				const page = await openFixture('TypeVoiceFixture', { theme, width, height: 900 });
				try {
					const framed = ['apphead', 'app-statehead', 'app-ident'];
					expect(await voices(page, framed), `${width}`).toEqual(all(framed, width < 1024 ? 'title 400 28px/36px' : 'title 400 32px/40px'));
					const desk = ['deskhead', 'desk-statehead', 'desk-ident'];
					expect(await voices(page, desk), `${width}`).toEqual(all(desk, 'title 400 32px/40px'));
					const apart = ['pagehead', 'statehead', 'ident', 'flowhead', 'app-sheet-ident'];
					expect(await voices(page, apart), `${width}`).toEqual(all(apart, 'title 400 28px/36px'));
				} finally {
					await page.close();
				}
			}
		});

		it('sets the label of a field in sans, at 15/22', async () => {
			expect(await read(['label'])).toEqual({ label: 'text 400 15px/22px' });
		});

		it('sets the name of the brand in the voice of titles, also where it is a link', async () => {
			for (const [id, voice] of Object.entries(await read(['ident', 'topbar', 'sidenav', 'footbrand']))) expect(voice, id).toMatch(/^title 400 /);
		});

		it('sets the title of a section, of a part of the page whatever its level, of a group of options and of a column in sans 500, at 18/26', async () => {
			const ids = ['section', 'sectionhead', 'sechead', 'sechead-h2', 'legend', 'legal', 'column'];
			expect(await read(ids)).toEqual(all(ids, 'text 500 18px/26px'));
		});

		it('sets the title of a card and of what unfolds in sans 500, at 16/24', async () => {
			const ids = ['card', 'cardact', 'disclosure'];
			expect(await read(ids)).toEqual(all(ids, 'text 500 16px/24px'));
		});

		it('sets the name of a group the same in a menu, a contents list, the palette, On this page and the list of a field: sans 500, at 13/18, in gray', async () => {
			const ids = ['group-nav', 'group-contents', 'group-contents-link', 'group-palette', 'group-toc', 'group-select'];
			const page = await openFixture('TypeVoiceFixture', { theme, width: 390, height: 900 });
			try {
				expect(await voices(page, ids)).toEqual(all(ids, 'text 500 13px/18px'));
				const { color } = await page.style('#muted', ['color']);
				for (const id of ids) expect((await page.style(`#${id}`, ['color'])).color, id).toBe(color);
			} finally {
				await page.close();
			}
		});

		it('sets the figure that is read first, in a tile and in the figures, in sans 500, at 24/32', async () => {
			const ids = ['tile', 'figs'];
			expect(await read(ids)).toEqual(all(ids, 'text 500 24px/32px'));
		});

		it('sets the date of the week view in sans 500, at 18/26', async () => {
			expect(await read(['weekdate'])).toEqual({ weekdate: 'text 500 18px/26px' });
		});

		it('sets the paragraphs of a card, a status, a welcome, an identity and a footer in sans, at 16/24', async () => {
			const ids = ['card-p', 'statehead-p', 'flowhead-p', 'ident-p', 'about'];
			expect(await read(ids)).toEqual(all(ids, 'text 400 16px/24px'));
		});

		it('writes in 500 what a browser draws bold on its own, until a rule of the product asks for another weight', async () => {
			const page = await openFixture('TypeVoiceFixture', { theme, width: 390, height: 900 });
			const bold = ['b', 'strong', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'th', 'optgroup'];
			const weights = () => page.raw.evaluate((names) => Object.fromEntries(names.map((name) => [name, getComputedStyle(document.querySelector(`#loose ${name}`)!).fontWeight])), bold);
			try {
				expect(await weights()).toEqual(all(bold, '500'));
				// The least a rule can weigh, and written before the styles of Telar
				await page.raw.evaluate((names) => document.head.insertAdjacentHTML('afterbegin', `<style>${names.join()}{font-weight:400}</style>`), bold);
				expect(await weights()).toEqual(all(bold, '400'));
			} finally {
				await page.close();
			}
		});

		it('keeps at 13/18 a status of another piece in the head of what opens: only the line under the title is 15/22', async () => {
			const badge = (id: string) => `<span class="t-badge t-badge--plain" id="${id}">En proceso</span>`;
			const inside = (at: string) => `<h2>Pedido</h2><div class="t-row"><span>Ana<small>${badge(`row-${at}`)}<span>10:42</span></small></span></div><div class="t-card"><h4>Pedido 12</h4>${badge(`card-${at}`)}</div><div class="t-card"><div class="t-card-head"><div><h4>Pedido 12</h4><span>${badge(`cardhead-${at}`)}<span>10:42</span></span></div></div></div>`;
			const found = await written(theme, `<div class="t-sheet-header">${inside('sheet')}</div><div class="t-dialog t-dialog--zones" style="position:static"><div class="t-dialog-head">${inside('dialog')}</div></div><div class="t-sidepanel t-sidepanel--zones"><div class="t-sidepanel-head">${inside('panel')}</div></div>`);
			expect(Object.keys(found)).toHaveLength(9);
			expect(found).toEqual(all(Object.keys(found), 'text 400 13px/18px'));
			const under = `<div class="t-sheet-header"><div><div><h2>Pedido</h2></div>${badge('beside')}</div></div><div class="t-sheet-header"><div><h2>Pedido</h2><p>${badge('line')} · 10:42</p></div></div>`;
			expect(await written(theme, under)).toEqual(all(['beside', 'line'], 'text 400 15px/22px'));
		});

		it('gives the status right under the title of a sheet, with no line of its own, the box of its 15/22', async () => {
			const page = await openFixture('TypeVoiceFixture', { theme, width: 390, height: 900 });
			try {
				expect(await voices(page, ['under-sheet-badge'])).toEqual({ 'under-sheet-badge': 'text 400 15px/22px' });
				expect((await page.rect('#under-sheet-badge')).height).toBe(22);
			} finally {
				await page.close();
			}
		});

		it('draws at 32/40 only the title of the screen: at 28/36 in a card or a popover, and at the size a product gives it', async () => {
			const titles = (at: string) => `<div class="t-statehead"><h1 id="state-${at}">Pedido</h1></div><div class="t-ident"><h2 id="ident-${at}">Negocio</h2></div>`;
			const inside = (at: string) => `<div class="t-card">${titles(`card-${at}`)}</div><div class="t-popover">${titles(`popover-${at}`)}</div><div class="mine">${titles(`own-${at}`)}</div>`;
			const own = '<style>.mine .t-ident h2,.mine .t-statehead h1{font-size:24px;line-height:32px}</style>';
			const found = await written(theme, `${own}<div class="t-desk-main">${inside('desk')}</div><div class="t-app"><div class="t-screen-body">${inside('app')}</div></div>`, 1280);
			const ids = (places: string[]) => places.flatMap((place) => ['desk', 'app'].flatMap((at) => [`state-${place}-${at}`, `ident-${place}-${at}`]));
			expect(found).toEqual({ ...all(ids(['card', 'popover']), 'title 400 28px/36px'), ...all(ids(['own']), 'title 400 24px/32px') });
		});

		it('leaves the text of a question and the title of a part of the page to a class of the product, as before', async () => {
			const own = '<style>.mine{font-size:18px;line-height:26px}.own{font:400 20px/30px var(--font-title)}</style>';
			const question = (dialog: string, body: string, id: string) => `<div class="t-dialog t-dialog--zones ${dialog}" role="alertdialog" aria-label="Pregunta" style="position:static"><div class="t-dialog-body ${body}"><p id="${id}">Mensaje.</p></div></div>`;
			const levels = ['h1', 'h2', 'h5', 'h6'];
			const found = await written(theme, `${own}${question('mine', '', 'by-dialog')}${question('', 'mine', 'by-body')}${question('', '', 'by-telar')}${levels.map((level) => `<div class="t-sechead"><${level} class="own" id="own-${level}">Parte</${level}></div><div class="t-sechead"><${level} id="plain-${level}">Parte</${level}></div>`).join('')}`);
			expect(found).toEqual({
				...all(['by-dialog', 'by-body'], 'text 400 18px/26px'),
				...all(['by-telar'], 'text 400 15px/22px'),
				...all(levels.map((level) => `own-${level}`), 'title 400 20px/30px'),
				...all(levels.map((level) => `plain-${level}`), 'text 500 18px/26px')
			});
		});

		it('leaves at 16/24 the paragraphs of a view dialog written by hand, and at 15/22 the text under its title', async () => {
			const found = await written(theme, '<div class="t-dialog t-dialog--view" style="position:static"><div class="t-sidepanel-head"><div><h2>Pedido</h2><p id="under-head">Mesa 4</p></div></div><p id="after-head">Contenido.</p><div><p id="inside">Contenido.</p><h4>Parte</h4><p id="after-part">Contenido.</p></div></div><div class="t-dialog t-dialog--view" style="position:static"><h4>Pedido</h4><p id="under-title">Mesa 4</p><p id="content">Contenido.</p></div>');
			expect(found).toEqual({ ...all(['under-head', 'under-title'], 'text 400 15px/22px'), ...all(['after-head', 'inside', 'after-part', 'content'], 'text 400 16px/24px') });
		});

		it('titles a section in sans 18/26 inside a dialog and an empty screen too, whatever its level', async () => {
			const parts = (at: string) => ['h2', 'h3', 'h4'].map((level) => `<div class="t-sechead"><${level} id="${at}-${level}">Parte</${level}></div>`).join('') + `<section class="t-section"><h4 id="${at}-section">Sección</h4></section>`;
			const found = await written(theme, `<div class="t-dialog" style="position:static">${parts('dialog')}</div><div class="t-dialog t-dialog--view" style="position:static">${parts('view')}</div><div class="t-empty">${parts('empty')}</div>`);
			expect(Object.keys(found)).toHaveLength(12);
			expect(found).toEqual(all(Object.keys(found), 'text 500 18px/26px'));
		});

		it('keeps the group-title of the type scale as the title of a section is set', async () => {
			const style = scale.find((one) => one.name === 'group-title')!;
			const voice = `${style.family.replace('font-', '')} ${style.fontWeight} ${style.fontSize}/${style.lineHeight}`;
			expect(await read(['section'])).toEqual({ section: voice });
		});
	});
}
