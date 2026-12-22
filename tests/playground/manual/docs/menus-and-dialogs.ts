import type { Docs } from './types';

/** The page of Menus and dialogs: the menu, the action sheet and the dialog of the board 05 Surfaces, which open over the page. Its cards are in Cards. */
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
		{
			id: "dialog",
			level: 2,
			title: "Dialog",
			blocks: [
				{ type: 'text', text: "Una pregunta que hay que contestar antes de seguir. Centrado porque es un bloque solo en su eje (10 Layout). Sus respuestas son el par de decisiones: del mismo ancho, la otra a la izquierda y la que confirma a la derecha; si es destructivo, la que confirma va en el color de peligro y la otra es de texto. Así responde todo diálogo de Telar, también la confirmación de una hoja y la de un panel." },
				{ type: 'demo', id: "dialog", piece: "Dialog" },
				{ type: 'text', text: "Si una etiqueta no cabe en media fila, las dos se apilan a todo el ancho con la que confirma arriba." },
				{ type: 'demo', id: "dialog-stacked", piece: "Dialog" },
				{ type: 'text', text: "Con una sola respuesta, va a todo el ancho. Escape y el velo siguen cancelando." },
				{ type: 'demo', id: "dialog-one", piece: "Dialog" },
			]
		},
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Acciones sobre un elemento, desktop", "Menu", "2"], ["Acciones sobre un elemento, móvil", "Action sheet", "3"], ["Un paso corto sin salir de la pantalla: editar, elegir, filtrar", "Sheet", "3"], ["Confirmar una pérdida o una decisión que no se deshace", "Dialog", "3"]] },
	rules: ["Nunca una hoja sobre otra hoja: un paso más dentro de una hoja es una sección (Sheet states). Un diálogo sí puede abrirse sobre una hoja, para confirmar.", "El diálogo tiene título en pregunta, una línea de consecuencia y dos salidas: la acción y Cancelar.", "Toda superficie de nivel 3 se cierra con Escape, con el velo y con su botón de cerrar.", "Dentro de un menú los rellenos van en surface-inset."]
};
