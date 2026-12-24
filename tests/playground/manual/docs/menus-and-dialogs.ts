import type { Docs } from './types';

/** The page of Menus: the menu and the action sheet of the board 05 Surfaces, which open over the page. Its cards are in Cards and its dialog in Dialog. */
export const docs: Docs = {
	import: "import Menu from 'telar/components/Menu.svelte';",
	sections: [
		{
			id: "menu",
			level: 2,
			title: "Menu",
			blocks: [
				{ type: 'text', text: "Nivel 2: se abre encima del contenido, con sombra en claro y borde en oscuro. Es 16 porque es una pieza simple, aunque flote." },
				{ type: 'text', text: "Aparece como un diálogo, aunque esté anclado a lo que lo abre: llega entero bajando 8 desde su botón, o subiendo si abre hacia arriba, y se va por el mismo camino, más rápido. Nunca se ve cortado por un borde. Se pega al borde derecho de lo que lo abre, para que las opciones estén siempre del mismo lado; al margen izquierdo de la pantalla si así no cabe, y centrado bajo un botón que está solo en medio. El menú que se abre al mantener un enlace que sale de la app es el mismo." },
				{ type: 'demo', id: "menu", piece: "Menu" },
			]
		},
		{
			id: "action-sheet",
			level: 2,
			title: "Action sheet",
			blocks: [
				{ type: 'text', text: "Una lista corta de acciones sobre un elemento, en móvil. En desktop es un menú. Cabecera como la de la hoja: cerrar a la izquierda y el nombre del elemento al centro; sin Cancelar. Se cierra con la X, deslizando hacia abajo, tocando fuera o con Escape; el foco entra en la primera acción." },
				{ type: 'demo', id: "action-sheet", piece: "ActionSheet" },
			]
		},
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Acciones sobre un elemento, desktop", "Menu", "2"], ["Acciones sobre un elemento, móvil", "Action sheet", "3"], ["Un paso corto sin salir de la pantalla: editar, elegir, filtrar", "Sheet", "3"]] },
	rules: ["Nunca una hoja sobre otra hoja: un paso más dentro de una hoja es una sección (Sheet states). Un diálogo sí puede abrirse sobre una hoja, para confirmar.", "Toda superficie de nivel 3 se cierra con Escape, con el velo y con su botón de cerrar.", "Dentro de un menú los rellenos van en surface-inset."]
};
