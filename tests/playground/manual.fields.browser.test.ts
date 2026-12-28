import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, openPiece } from '../browser/harness';

afterAll(closeHarness);

describe('the rule of fields and boxes in the manual', () => {
	it('says when fields go inside a card and when they go loose, with an example of each card', async () => {
		const page = await openManual('components/lists', { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector('section[data-section="fields-and-cards"] [data-stage]');
			const section = await page.raw.$eval('section[data-section="fields-and-cards"]', (node) => ({
				rules: [...node.querySelectorAll('.rules > li')].map((li) => li.textContent!.trim()),
				// What the examples draw: a card that holds a part of the page with its fields, and a card with its title for each set that repeats
				part: [...node.querySelectorAll('[data-demo="fields-and-cards-part"] .t-card')].filter((card) => card.querySelector('.t-field')).length,
				set: [...node.querySelectorAll('[data-demo="fields-and-cards-repeat"] .t-card')].filter((card) => card.querySelector(':scope > .t-card-head h4') && card.querySelectorAll(':scope > .t-card-body > .t-field').length >= 2).length,
				grouped: node.querySelectorAll('[data-stage] .t-group .t-field').length
			}));
			const says = (...words: string[]) => section.rules.filter((rule) => words.every((word) => rule.includes(word)));
			expect(says('Card', 'separa', 'misma pantalla u hoja')).toHaveLength(1);
			expect(says('es el formulario', 'sueltos')).toHaveLength(1);
			expect(says('parte de una página', 'tarjeta')).toHaveLength(1);
			expect(says('se repite', 'su propia Card', 'título en su cabecera', 'uno solo')).toHaveLength(1);
			expect(says('no puede repetirse', 'sueltos')).toHaveLength(1);
			expect(says('un solo campo', 'sueltos')).toHaveLength(1);
			expect(says('switch', 'debajo del grupo')).toHaveLength(1);
			expect(says('temas distintos', 'títulos de sección')).toHaveLength(1);
			expect(section.part).toBe(1);
			expect(section.set).toBeGreaterThanOrEqual(2);
			expect(section.grouped).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the gallery of Group and line', () => {
	// Fields are loose or in a Card: the gallery does not show them inside a group
	it('shows no field inside a group', async () => {
		const page = await openPiece('GroupLine');
		try {
			await page.raw.waitForSelector('.t-group');
			expect(await page.raw.$$eval('.t-group .t-field', (fields) => fields.length)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
