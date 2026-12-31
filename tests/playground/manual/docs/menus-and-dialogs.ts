import type { Docs } from './types';

/** The page of Menus: the menu and the action sheet, which open over the page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Menu"],
			blocks: [
				{ type: 'text', text: "Nivel 2: se abre encima del contenido, con sombra en claro y borde en oscuro." },
				{ type: 'try', id: "try-menu", piece: "Menu" },
				{ type: 'text', text: "Aparece como un diálogo, aunque esté anclado a lo que lo abre: llega entero bajando 8 desde su botón, o subiendo si abre hacia arriba, y se va por el mismo camino, más rápido." },
				{ type: 'rules', items: [
					"<b>Siempre entero.</b> Nunca se ve cortado por un borde.",
					"<b>Las opciones, del mismo lado.</b> Se pega al borde derecho de lo que lo abre, para que las opciones estén siempre del mismo lado; al margen izquierdo de la pantalla si así no cabe, y centrado bajo un botón que está solo en medio.",
					"<b>También al mantener un enlace.</b> El menú que se abre al mantener un enlace que sale de la app es el mismo.",
					"<b>La esquina de una pieza simple.</b> Es de 16 porque es una pieza simple, aunque flote."
				] },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Un menú en un producto, junto a lo que sus opciones cambian." }]
		},
		{
			id: "in-a-list",
			level: 3,
			title: "In a list",
			blocks: [
				{ type: 'text', text: "Cada fila lleva sus acciones en su propio menú. Abre uno y elige: abajo dice qué se eligió y en cuál." },
				{ type: 'demo', id: "in-a-list", piece: "Menu" },
			]
		},
		{
			id: "before-deleting",
			level: 3,
			title: "Before deleting",
			blocks: [
				{ type: 'text', text: "Lo que no se puede deshacer se pregunta antes. Elige Eliminar: el menú se cierra y la pregunta llega en un <code>Dialog</code>." },
				{ type: 'demo', id: "before-deleting", piece: "Menu", drawn: 320 },
			]
		},
		{
			id: "contact",
			level: 3,
			title: "Contact",
			blocks: [
				{ type: 'text', text: "Opciones que son enlaces, bajo un botón que está solo en medio. El botón también es un enlace (<code>triggerHref</code>), así que sirve sin JavaScript." },
				{ type: 'demo', id: "contact", piece: "Menu", drawn: 304 },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Un menú abierto cambia de lugar según el espacio que hay, y una de sus opciones puede estar apagada." },
				{ type: 'states', id: "menu-states", piece: "Menu", drawn: 336, states: [
					{ id: "option-off", name: "Una apagada", text: "Una opción que ahora no aplica sigue a la vista, con su razón debajo. Tocarla no hace nada." },
					{ id: "upward", name: "Hacia arriba", text: "Si no cabe debajo de su botón, abre hacia arriba." },
					{ id: "at-the-margin", name: "Junto al margen", text: "Si desde el borde derecho de su botón no cabe, se pega al margen izquierdo de la pantalla." },
				] },
			]
		},
		{
			id: "action-sheet",
			level: 2,
			title: "Action sheet",
			blocks: [
				{ type: 'text', text: "Una lista corta de acciones sobre un elemento, en móvil: va en una <code>Sheet</code> que abre el producto." },
				{ type: 'rules', items: [
					"<b>La cabecera de siempre.</b> Cabecera como la de la hoja: cerrar a la izquierda y el nombre del elemento al centro; sin Cancelar y sin check.",
					"<b>Eliminar, aparte.</b> Cada acción es una fila y Eliminar va al final, separada.",
					"<b>Se cierra como toda hoja.</b> Se cierra con la X, deslizando hacia abajo, tocando fuera o con Escape; el foco entra en la primera acción.",
					"<b>En desktop, un menú.</b> En desktop va un <code>Menu</code> anclado a su botón: el producto elige cuál monta, ninguna se convierte en la otra."
				] },
				{ type: 'demo', id: "action-sheet", piece: "Sheet", drawn: 516 },
			]
		},
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Acciones sobre un elemento, desktop", "Menu", "2"], ["Acciones sobre un elemento, móvil", "Sheet", "3"], ["Un paso corto sin salir de la pantalla, en el teléfono: editar, elegir, filtrar", "Sheet", "3"], ["El mismo paso, en tableta y computadora", "Dialog", "3"]] },
	rules: [
		"<b>Nunca una hoja sobre otra hoja.</b> Un paso más dentro de una hoja es una sección (está en Sheets, en Section). Un diálogo sí puede abrirse sobre una hoja, para confirmar.",
		"<b>Tres formas de cerrar.</b> Toda superficie de nivel 3 se cierra con Escape, con el velo y con su botón de cerrar.",
		"<b>Nunca del color del menú.</b> Dentro de un menú los rellenos van en surface-inset."
	]
};
