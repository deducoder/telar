import type { Docs } from './types';

/** The page of the board 09 Desktop: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "side-navigation",
			level: 2,
			title: "Side navigation",
			components: ["SideNav"],
			blocks: [
				{ type: 'text', text: "La navegación de escritorio, abierta o recogida: tienen las mismas filas en el mismo lugar y recogida solo esconde el texto." },
				{ type: 'table', head: ["Navegación", "Ancho"], rows: [["Abierta", "248"], ["Recogida", "72"]] },
				{ type: 'rules', items: [
					"<b>Recogida dice lo mismo.</b> El nombre del grupo pasa a una línea, la cuenta pasa a una marca sobre el ícono y Tu cuenta se queda abajo.",
					"<b>El ícono dice qué hará.</b> El botón de arriba usa left_panel_close y left_panel_open."
				] },
				{ type: 'demo', id: "side-navigation", piece: "WeekView" },
			]
		},
		{
			id: "view-dialog",
			level: 2,
			title: "View dialog",
			blocks: [
				{ type: 'text', text: "El mismo contenido en un <code>Dialog</code>, para verlo más ancho en una computadora o abrirlo en una tableta." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Ancho", "560"]] },
				{ type: 'rules', items: [
					"<b>El producto elige.</b> El panel no se vuelve diálogo solo: si ofreces los dos, el botón que cambia de uno a otro es tuyo.",
					"<b>El pie es del producto.</b> Las acciones van en el pie y el producto las acomoda."
				] },
				{ type: 'demo', id: "view-dialog", piece: "Dialog", drawn: [420, 420] },
			]
		},
		{
			id: "toolbar-and-wide-rows",
			level: 2,
			title: "Toolbar and wide rows",
			components: ["Toolbar", "WideRows"],
			blocks: [
				{ type: 'text', text: "Búsqueda y cambio de vista en una línea, píldoras debajo. Las filas anchas son las filas de 04 Lists con columnas: encabezados arriba, números alineados a la derecha, una fila por renglón y nunca una tabla con líneas." },
				{ type: 'demo', id: "toolbar-and-wide-rows", piece: "WeekView" },
			]
		},
		{
			id: "week-view",
			level: 2,
			title: "Week view",
			components: ["WeekView"],
			blocks: [
				{ type: 'text', text: "Cada día es un bloque sólido; las líneas de hora no tocan sus bordes. Las citas son superficies lisas, sin acento ni colores por tipo; el acento marca solo hoy y la hora actual. Fin de semana más tenue. Día, Semana y Mes con el control segmentado." },
				{ type: 'demo', id: "week-view", piece: "WeekView" },
			]
		},
	],
};
