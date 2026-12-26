import type { Docs } from './types';

/** The page of Menus: the menu and the action sheet of the board 05 Surfaces, which open over the page. Its cards are in Cards and its dialog in Dialog. */
export const docs: Docs = {
	sections: [
		{
			id: "menu",
			level: 2,
			title: "Menu",
			components: ["Menu"],
			blocks: [
				{ type: 'text', text: "Nivel 2: se abre encima del contenido, con sombra en claro y borde en oscuro." },
				{ type: 'text', text: "Aparece como un diálogo, aunque esté anclado a lo que lo abre: llega entero bajando 8 desde su botón, o subiendo si abre hacia arriba, y se va por el mismo camino, más rápido." },
				{ type: 'rules', items: [
					"<b>Siempre entero.</b> Nunca se ve cortado por un borde.",
					"<b>Las opciones, del mismo lado.</b> Se pega al borde derecho de lo que lo abre, para que las opciones estén siempre del mismo lado; al margen izquierdo de la pantalla si así no cabe, y centrado bajo un botón que está solo en medio.",
					"<b>También al mantener un enlace.</b> El menú que se abre al mantener un enlace que sale de la app es el mismo.",
					"<b>La esquina de una pieza simple.</b> Es de 16 porque es una pieza simple, aunque flote."
				] },
				{ type: 'demo', id: "menu", piece: "Menu" },
			]
		},
		{
			id: "action-sheet",
			level: 2,
			title: "Action sheet",
			components: ["ActionSheet"],
			blocks: [
				{ type: 'text', text: "Una lista corta de acciones sobre un elemento, en móvil: va en una <code>Sheet</code> que abre el producto." },
				{ type: 'rules', items: [
					"<b>La cabecera de siempre.</b> Cabecera como la de la hoja: cerrar a la izquierda y el nombre del elemento al centro; sin Cancelar y sin check.",
					"<b>Eliminar, aparte.</b> Cada acción es una fila y Eliminar va al final, separada.",
					"<b>Se cierra como toda hoja.</b> Se cierra con la X, deslizando hacia abajo, tocando fuera o con Escape; el foco entra en la primera acción.",
					"<b>En desktop, un menú.</b> En desktop va un <code>Menu</code> anclado a su botón: el producto elige cuál monta, ninguna se convierte en la otra."
				] },
				{ type: 'demo', id: "action-sheet", piece: "Sheet", drawn: 516 },
				{ type: 'text', text: "<code>ActionSheet</code> se quita en la v0.16.0: usa <code>Sheet</code>, como en este ejemplo, y <code>Menu</code> donde quieras un menú. Mientras tanto funciona igual." },
			]
		},
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Acciones sobre un elemento, desktop", "Menu", "2"], ["Acciones sobre un elemento, móvil", "Sheet", "3"], ["Un paso corto sin salir de la pantalla, en el teléfono: editar, elegir, filtrar", "Sheet", "3"]] },
	rules: [
		"<b>Nunca una hoja sobre otra hoja.</b> Un paso más dentro de una hoja es una sección (Sheet states). Un diálogo sí puede abrirse sobre una hoja, para confirmar.",
		"<b>Tres formas de cerrar.</b> Toda superficie de nivel 3 se cierra con Escape, con el velo y con su botón de cerrar.",
		"<b>Nunca del color del menú.</b> Dentro de un menú los rellenos van en surface-inset."
	]
};
