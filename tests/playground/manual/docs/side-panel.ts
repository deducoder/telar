import type { Docs } from './types';

/** The page of SidePanel: the detail of an element beside the page, on a computer. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["SidePanel"],
			blocks: [
				{ type: 'text', text: "El detalle de lo que se tocó, junto a la página y no encima de ella. El título y los botones van en la cabecera (<code>header</code>), lo que se lee en el contenido y las decisiones en el pie (<code>footer</code>). Si el contenido no cabe, se desplaza solo él: la cabecera y el pie siguen a la vista." },
				{ type: 'text', text: "El panel lateral es de la computadora: en tableta el detalle va en un <code>Dialog</code> y en el teléfono, en una <code>Sheet</code>." },
				{ type: 'try', id: "try-side-panel", piece: "SidePanel" },
				{ type: 'rules', items: [
					"<b>Más angosto si falta espacio.</b> Mide 400, y 360 en una ventana de menos de 1280. <code>width</code> dice otro ancho, en px.",
					"<b>No se cierra solo.</b> Solo lo cierra el producto: Escape y tocar fuera no hacen nada, porque la página sigue en uso.",
					"<b>De vuelta a donde estaba.</b> Al cerrarlo, el producto regresa el foco a lo que lo abrió.",
					"<b>La navegación le hace lugar.</b> Mientras está abierto, la navegación lateral se pliega; al cerrarlo vuelve a como estaba."
				] },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Un panel en un producto, junto a la página que lo abre. En un lugar angosto, estos ejemplos esconden la lista mientras el detalle está abierto." }]
		},
		{
			id: "beside-a-list",
			level: 3,
			title: "Beside a list",
			blocks: [
				{ type: 'text', text: "Toca un elemento y luego otro: el panel cambia de detalle sin cerrarse." },
				{ type: 'demo', id: "side-panel", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "ask-over-the-panel",
			level: 3,
			title: "Ask over the panel",
			blocks: [
				{ type: 'text', text: "Rechazar no se deshace: toca el botón y la pregunta llega en un <code>Dialog</code>, con el panel como estaba." },
				{ type: 'demo', id: "ask-over-the-panel", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "to-read",
			level: 3,
			title: "To read",
			blocks: [
				{ type: 'text', text: "Un detalle que solo se lee no lleva pie, y su espacio no queda." },
				{ type: 'demo', id: "to-read", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Cerrado no se dibuja. Abierto mide lo mismo con poco o con mucho: lo que no cabe se desplaza entre su cabecera y su pie." },
				{ type: 'state-table', id: "try-side-panel", piece: "SidePanel" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["El detalle de un elemento, en computadora", "Side panel"], ["El detalle de un elemento, en tableta", "Dialog"], ["El detalle de un elemento, en el teléfono", "Sheet"], ["Un detalle ancho, a varias columnas, en computadora", "Dialog"], ["Una tarea corta con campos, en el teléfono", "Sheet"], ["Una tarea corta con campos, en tableta y computadora", "Dialog"], ["Confirmar una pérdida o una decisión que no se deshace", "Dialog"]] },
	rules: [
		"<b>El panel es de la computadora.</b> El producto elige qué muestra en cada tamaño: el panel con sus tres zonas no se convierte en hoja ni en diálogo por el ancho de la ventana.",
		"<b>La pregunta va encima.</b> Si algo no se deshace, se pregunta con un diálogo encima del panel, que se queda como estaba."
	]
};
