import type { Docs } from './types';

/** The page of the board 09 Desktop: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import WeekView from 'telar/components/WeekView.svelte';",
	status: "Decided",
	layer: "Layer 3 · Components",
	sections: [
		{
			id: "side-navigation",
			level: 2,
			title: "Side navigation",
			blocks: [
				{ type: 'text', text: "Abierta (248) y recogida (72) tienen las mismas filas en el mismo lugar; recogida solo esconde el texto. El nombre del grupo pasa a una línea, la cuenta pasa a una marca sobre el ícono y Tu cuenta se queda abajo. El botón de arriba usa left_panel_close y left_panel_open." },
				{ type: 'demo', id: "side-navigation", piece: "WeekView" },
			]
		},
		{
			id: "side-panel",
			level: 2,
			title: "Side panel",
			blocks: [
				{ type: 'text', text: "El detalle de lo que se tocó. Bloque surface-alt de radio 28, a la altura de la navegación. Encabezado: título y hora, opciones, modo de vista y cerrar. Acciones abajo en dos columnas." },
				{ type: 'demo', id: "side-panel", piece: "WeekView" },
			]
		},
		{
			id: "view-dialog",
			level: 2,
			title: "View dialog",
			blocks: [
				{ type: 'text', text: "El mismo contenido en un diálogo centrado de 560 con velo (mostrado a 80 %). close_fullscreen lo regresa al panel; las acciones van abajo a la derecha, como en todo diálogo." },
				{ type: 'demo', id: "view-dialog", piece: "WeekView" },
			]
		},
		{
			id: "fixed-card",
			level: 2,
			title: "Fixed card",
			blocks: [
				{ type: 'text', text: "La tarjeta con acciones (05 Surfaces) a alto fijo de 252, igual en teléfono, tablet y escritorio: encabezado, una línea con lo que contiene (cortada con puntos), total con su ayuda y, abajo, sus acciones o una ayuda. Toda la tarjeta se toca para abrir el detalle; sus botones actúan sin abrirla. La abierta lleva el contorno del acento." },
				{ type: 'demo', id: "fixed-card", piece: "WeekView" },
			]
		},
		{
			id: "toolbar-and-wide-rows",
			level: 2,
			title: "Toolbar and wide rows",
			blocks: [
				{ type: 'text', text: "Búsqueda y cambio de vista en una línea, píldoras debajo. Las filas anchas son las filas de 04 Lists con columnas: encabezados arriba, números alineados a la derecha, una fila por renglón y nunca una tabla con líneas." },
				// UNKNOWN {'type': 'unknown', 'tag': 'div', 'class': ['telar', 'pane']}
				// UNKNOWN {'type': 'unknown', 'tag': 'div', 'class': ['telar', 'pane']}
			]
		},
		{
			id: "week-view",
			level: 2,
			title: "Week view",
			blocks: [
				{ type: 'text', text: "Cada día es un bloque sólido; las líneas de hora no tocan sus bordes. Las citas son superficies lisas, sin acento ni colores por tipo; el acento marca solo hoy y la hora actual. Fin de semana más tenue. Día, Semana y Mes con el control segmentado." },
				// UNKNOWN {'type': 'unknown', 'tag': 'div', 'class': ['cv-flow']}
				// UNKNOWN {'type': 'unknown', 'tag': 'div', 'class': ['cv-flow']}
			]
		},
	],
};
