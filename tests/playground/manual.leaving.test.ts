// What leaves Telar in v0.16.0 says so where the manual shows it, and nowhere else
import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';

const pages = import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' });

const told = Object.entries(pages)
	.filter(([, docs]) => docs)
	.flatMap(([file, docs]) =>
		docs.sections.flatMap((section) =>
			section.blocks.flatMap((block) => (block.type === 'text' && block.text.includes('v0.16.0') ? [[file.slice('./manual/docs/'.length, -'.ts'.length), section.id, block.text]] : []))
		)
	);

describe('the manual says what leaves in v0.16.0', () => {
	it('in the section that shows each piece and each selling style, with what replaces it', () => {
		expect(told.sort(([a], [b]) => a.localeCompare(b))).toEqual([
			['code-display', 'code-display', "<code>CodeDisplay</code> se quita en la v0.16.0: usa <code>QrCode</code> y <code>CopyButton</code>, que tienen su página. Mientras tanto funciona igual."],
			['code-display', 'code-display-in-a-box', "La tarjeta de recompensa (<code>CodeDisplay</code> con <code>title</code>) se quita en la v0.16.0. Mientras tanto funciona igual."],
			['code-display', 'without-a-code', "<code>StampCard</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['code-display', 'wallet-button', "<code>WalletButton</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['inputs', 'editable-list', "<code>SecondLanguageList</code> se quita en la v0.16.0: usa <code>Field</code>, que tiene su página. Mientras tanto funciona igual."],
			['lists', 'row', "La fila que vende (<code>t-row--sell</code>) se quita en la v0.16.0. Mientras tanto se ve igual."],
			['lists', 'fields-and-cards', "<code>t-card--compact</code> se quita en la v0.16.0: usa <code>Card</code>, que tiene su página. Mientras tanto se ve igual."],
			['lists', 'removed-place', "El lugar de una tarjeta (<code>shape=\"card\"</code> de <code>RemovedPlace</code>) se quita en la v0.16.0; el de una fila y el de una línea se quedan. Mientras tanto funciona igual."],
			['menus-and-dialogs', 'action-sheet', "<code>ActionSheet</code> se quita en la v0.16.0: usa <code>Sheet</code>, como en este ejemplo, y <code>Menu</code> donde quieras un menú. Mientras tanto funciona igual."],
			['navigation', 'header', "<code>PubHead</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['navigation', 'header-actions', "<code>actions</code> de <code>HeadPill</code> se quita en la v0.16.0: pon tus botones como su contenido, como en estos ejemplos. Mientras tanto funciona igual."],
			['photo-cards', 'grid', "La tarjeta que vende en cuadrícula, grande y horizontal (<code>t-card--sell</code>) y su rejilla (<code>t-cardgrid</code>) se quitan en la v0.16.0. Mientras tanto se ven igual."],
			['photo-cards', 'featured-row', "La fila (<code>CardRow</code>) y la tarjeta destacada (<code>t-card--feature</code>) se quitan en la v0.16.0. Mientras tanto se ven igual."],
			['photo-cards', 'featured-horizontal', "La fila (<code>CardRow</code>) se quita en la v0.16.0; los puntos (<code>PageDots</code>) se quedan. Mientras tanto funciona igual."],
			['photo-cards', 'position-dots', "La fila de estos ejemplos (<code>CardRow</code>) se quita en la v0.16.0; los puntos (<code>PageDots</code>) se quedan y van bajo lo que se desliza de lado de una en una. Mientras tanto funciona igual."],
			['photo-cards', 'small-row', "La fila de tarjetas chicas (<code>CardRow</code> con <code>small</code>) se quita en la v0.16.0. Mientras tanto funciona igual."],
			['photo-cards', 'price-in-the-detail', "<code>t-detail-price</code> se quita en la v0.16.0. Mientras tanto se ve igual."],
			['qr-code', 'size', "La rejilla <code>t-qrgrid</code> se quita en la v0.16.0. Mientras tanto se ve igual. <code>t-qrtile</code> tampoco se escribe a mano: usa <code>QrCode</code>, que tiene su página y la sigue dibujando. Como clase de tu marcado se quita en la v0.16.0."],
			['scanner', 'scanner', "<code>Scanner</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['selection', 'several-in-a-group', "<code>MultiChoice</code> se quita en la v0.16.0: usa <code>Choice</code> con <code>multiple</code>, que tiene su página. Mientras tanto funciona igual. Para elegir varias opciones que se guardan con el formulario, MultiChoice: las opciones son filas de un grupo, separadas por una línea, con el nombre a la izquierda y el cuadro a la derecha. Toda la fila se toca y toma la forma de una fila de enlace; el foco del teclado rodea la fila. La segunda línea (<code>detail</code>) dice qué hace la opción o por qué no se puede elegir. Con más de seis opciones, una fila con las elegidas abre su sección con las mismas filas."],
			['selection', 'one-in-a-group', "<code>OneChoice</code> se quita en la v0.16.0: usa <code>Choice</code>, que tiene su página. Mientras tanto funciona igual. Para elegir una opción de una lista que se guarda con el formulario, OneChoice: las opciones son filas de un grupo, separadas por una línea, con el nombre a la izquierda y el círculo a la derecha, igual que las de varias opciones. Toda la fila se toca, toma la misma forma que una fila de varias y el foco del teclado rodea la fila; elegir una deja de elegir la otra. La segunda línea (<code>detail</code>) dice qué hace la opción o por qué no se puede elegir. Con más de seis opciones, una fila con la elegida abre su sección con las mismas filas, y la elegida vuelve a la fila con Listo."],
			['sheets', 'sheet', "La hoja es del teléfono: en tableta y computadora la tarea va en un <code>Dialog</code>. La forma centrada que toma <code>Sheet</code> en una ventana ancha se quita en la v0.16.0. Mientras tanto funciona igual."],
			['sheets', 'sheet', "Sin <code>header</code>, Telar dibuja una cabecera con cerrar a la izquierda y el título al centro. El check a la derecha (<code>doneLabel</code>), <code>headAction</code>, <code>subtitle</code> y la pregunta de <code>dirty</code> se quitan en la v0.16.0. Mientras tanto funcionan igual."],
			['side-panel', 'side-panel', "El panel lateral es de la computadora: en tableta el detalle va en un <code>Dialog</code> y en el teléfono, en una <code>Sheet</code>. Las otras dos formas de <code>SidePanel</code>, la hoja en una ventana angosta y el diálogo centrado, se quitan en la v0.16.0. Mientras tanto funcionan igual."],
			['surfaces', 'brand-tints', "Los tintes de marca (<code>t-card--anil</code>, <code>t-card--teja</code> y <code>t-card--encino</code>) se quitan en la v0.16.0. Mientras tanto se ven igual."],
			['surfaces', 'fixed-card', "<code>fixed</code>, <code>t-card--fixed</code> y <code>t-card-clip</code> se quitan en la v0.16.0, con el contorno de acento de la tarjeta abierta. Mientras tanto se ven igual."],
			['surfaces', 'overview-card', "<code>OverviewCard</code> se quita en la v0.16.0: usa <code>Card</code> y <code>Figures</code>, que tienen su página. Mientras tanto funciona igual."],
			['tracker', 'tracker-compact', "<code>Tracker</code> se quita en la v0.16.0: usa <code>Steps</code>, que tiene su página. Mientras tanto funciona igual."]
		]);
	});

	it('in the rules that still give a class that leaves', () => {
		const rules = Object.values(pages)
			.filter((docs) => docs)
			.flatMap((docs) => docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []))))
			.filter((rule) => rule.includes('<code>t-card--compact</code>'));
		expect(rules).toEqual(["Cuando un conjunto de dos o más campos se repite, o puede repetirse porque se agregan más, cada conjunto va en su propia tarjeta compacta (<code>t-card--compact</code>) con el título dentro, también cuando hay uno solo. La clase se quita en la v0.16.0: en su lugar va <code>Card</code>, con el título en su cabecera y los campos en su contenido."]);
	});

	it('and the examples of the actions of a page head put the buttons of the product in HeadPill', () => {
		const sources = import.meta.glob<string>('./manual/docs/navigation/header-{pill,open,long}.svelte', { eager: true, query: '?raw', import: 'default' });
		expect(Object.keys(sources)).toHaveLength(3);
		for (const [file, source] of Object.entries(sources)) {
			expect(source, file).toMatch(/<HeadPill label="[^"]+">\s*<button/);
			expect(source, file).not.toContain('t-headpill');
		}
	});
});
