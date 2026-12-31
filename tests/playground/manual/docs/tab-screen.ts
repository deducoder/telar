import type { Docs } from './types';

/** The page of the tab screen (`TabScreen` and the `t-screen` classes), a board the canvas draws inside 06 Navigation. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["TabScreen"],
			blocks: [
				{ type: 'text', text: "El marco de cada pestaña (<code>TabScreen</code>, o las clases <code>t-screen</code>, <code>t-screen-body</code> y <code>t-tabbar-wrap</code>): la cabecera (<code>AppBar</code>) arriba, el contenido en una columna y la barra de pestañas fija abajo." },
				{ type: 'try', id: "try-tab-screen", piece: "TabScreen" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [
				{ type: 'text', text: "La pantalla con su cabecera, su lista y sus barras." }
			]
		},
		{
			id: "with-a-list",
			level: 3,
			title: "With a list",
			blocks: [
				{ type: 'text', text: "Lo que pasa bajo la barra se difumina y se desvanece hacia el fondo de la página mientras se desplaza, así la barra nunca se confunde con el contenido." },
				{ type: 'demo', id: "tab-screen", piece: "TabBar", flush: true },
			]
		},
		{
			id: "with-a-summary",
			level: 3,
			title: "With a summary",
			blocks: [
				{ type: 'text', text: "Con algo elegido aparece la barra de resumen, 16 arriba de las pestañas, y el desvanecido sube para cubrir las dos." },
				{ type: 'demo', id: "tab-screen-summary", piece: "SummaryBar", flush: true },
			]
		},
		{
			id: "at-the-end",
			level: 3,
			title: "At the end of the list",
			blocks: [
				{ type: 'text', text: "Al final de una lista larga ya no pasa nada por debajo: el desvanecido se apaga y el último elemento se ve completo y nítido." },
				{ type: 'demo', id: "tab-screen-end", piece: "TabBar", flush: true },
			]
		},
		{
			id: "with-no-tabs",
			level: 3,
			title: "With no tabs",
			blocks: [
				{ type: 'text', text: "Sin pestañas es la misma pantalla sin la barra de abajo: el contenido llega hasta el final y, con algo elegido, se detiene arriba de la barra de resumen." },
				{ type: 'demo', id: "tab-screen-no-tabs", piece: "SummaryBar", flush: true },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "La pantalla mientras la lista pasa bajo la barra, sin nada elegido y con algo elegido. Cómo se ve al final de la lista está en At the end of the list." },
				{ type: 'state-table', id: "try-tab-screen", piece: "TabScreen" }
			]
		},
		{
			id: "room-below",
			level: 2,
			title: "Room below",
			blocks: [
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Columna del contenido", "Hasta 480, centrada"], ["Barra de pestañas", "A 24 del fondo y a 16 de los lados"], ["En un iPhone con rayita de inicio", "La barra baja hasta justo arriba de ella, sin sumar los 24"], ["En Safari del iPhone", "Unos 24 arriba de la barra de Safari"]] },
				{ type: 'table', head: ["El último elemento se detiene", "Cuánto"], rows: [["Arriba de la barra", "24, el mismo aire que hay entre los filtros y la lista"], ["Con barra de resumen", "24 arriba de ella"]] },
				{ type: 'rules', items: [
					"<b>El espacio lo pone Telar.</b> Telar calcula el espacio de abajo por lo que está fijo: ningún producto lo escribe a mano.",
					"<b>Si todo cabe, nada se mueve.</b> Una pantalla que no llena el alto no se desplaza ni lleva desvanecido."
				] },
			]
		},
		{
			id: "from-a-tab",
			level: 2,
			title: "A page opened from a tab",
			blocks: [
				{ type: 'rules', items: [
					"<b>Lo que abre sigue en su pestaña.</b> Una página que se abre desde una pestaña, como las secciones de un negocio, sigue siendo pantalla de pestaña: con <code>back</code> lleva arriba la flecha atrás y sus acciones, el título debajo, y la barra con su pestaña marcada.",
					"<b>En escritorio, junto al título.</b> Dentro del marco de escritorio (<code>DesktopShell</code> con <code>back</code>), la flecha va a la izquierda del título.",
					"<b>La flecha es un enlace.</b> Lleva a la página de la que se abrió."
				] },
			]
		},
		{
			id: "on-a-desktop",
			level: 2,
			title: "On a desktop",
			blocks: [
				{ type: 'text', text: "Una pantalla que también va en escritorio usa <code>AppShell</code>: se escribe una vez y su marco cambia con el ancho." },
				{ type: 'table', head: ["Ancho", "Marco"], rows: [["Menos de 1024", "Este"], ["Desde 1024", "La navegación lateral, el bloque principal y el panel de <code>DesktopShell</code>, sin la barra de pestañas"]] },
				{ type: 'rules', items: [
					"<b>Llega con su marco.</b> Lo elige el CSS por el ancho, así que el servidor ya manda el marco que toca: una pantalla ancha nunca muestra primero el de teléfono, y al cruzar 1024 cambia sin recargar.",
					"<b>Una pantalla, escrita una vez.</b> Una pantalla que va en teléfono y en escritorio usa AppShell; nunca elige su marco con JavaScript ni escribe su contenido dos veces."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["El marco de una pestaña en una pantalla de teléfono", "TabScreen"], ["Una pantalla que va en teléfono y en escritorio", "AppShell"], ["Ir a los lugares principales, en un marco que ya existe", "TabBar"]] },
	rules: [
		"<b>Un marco para todas.</b> Toda pantalla de pestaña usa este marco; nunca una envoltura propia para la barra ni un espacio de abajo escrito a mano.",
		"<b>Crear vive en la cabecera.</b> En la mitad izquierda de la pastilla (<code>t-headpill</code>): la pantalla de pestaña no lleva botón flotante.",
		"<b>Se desplaza la página.</b> La cabecera se va con el contenido y las barras se quedan. Con <code>sticky</code> se quedan también sus botones.",
		"<b>Nada pasa nítido debajo.</b> Todo lo que flota fijo abajo sobre contenido que se desplaza lleva el desvanecido detrás: nunca pasa nítido bajo una barra."
	]
};
