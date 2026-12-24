import type { Docs } from './types';

/** The page of Dialog, the one of the board 05 Surfaces: it opens over the page. */
export const docs: Docs = {
	import: "import Dialog from 'telar/components/Dialog.svelte';",
	sections: [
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
	which: { head: ["Need", "Use", "Level"], rows: [["Confirmar una pérdida o una decisión que no se deshace", "Dialog", "3"]] },
	rules: ["El diálogo tiene título en pregunta, una línea de consecuencia y dos salidas: la acción y Cancelar."]
};
