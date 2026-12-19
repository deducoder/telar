import type { Docs } from './types';

/** The page of the board 05 Surfaces: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import Card from 'telar/components/Card.svelte';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "card",
			level: 2,
			title: "Card",
			blocks: [
				{ type: 'text', text: "Nivel 1, 28 porque agrupa. Los tres tintes de marca sirven para separar bloques de lectura, nunca para el acento." },
				{ type: 'demo', id: "card", piece: "Card" },
			]
		},
		{
			id: "card-with-actions",
			level: 2,
			title: "Card with actions",
			blocks: [
				{ type: 'text', text: "Una tarjeta que muestra algo por atender y deja actuar sin abrirlo. Se lee en tres pasos: qué es, qué contiene y qué sigue." },
				{ type: 'demo', id: "card-with-actions", piece: "Card" },
				{ type: 'rules', items: ["Anatomía: cabecera (título en voz, una línea de meta debajo y, a la derecha, opciones en plain o la insignia de estado), contenido, total con su ayuda y pie. Las zonas se separan con 16, sin filetes ni icono de tipo.", "Radio 28 y relleno 20, como bloque que agrupa piezas. La cantidad va en muted en la misma línea que el nombre; solo el importe del total va en 500.", "El pie lleva a lo más dos botones: el siguiente paso en primario y, solo si la tarjeta hace una pregunta, la otra respuesta en secundario, del mismo ancho. Un solo botón va a todo el ancho.", "Responder una pregunta (Rechazar) no es destructivo: va en secundario, sin rojo. Cancelar, eliminar y editar van en el menú de la cabecera, y lo destructivo se confirma con un diálogo. Es la misma regla de la hoja.", "Sin acciones pendientes, la tarjeta no tiene pie y su estado va como insignia en la cabecera.", "Una tarjeta con botones no es tocable en sí: un solo destino por gesto."] },
			]
		},
		{
			id: "overview-card",
			level: 2,
			title: "Overview card",
			blocks: [
				{ type: 'text', text: "Dice cómo va algo que la persona tiene funcionando (<code>OverviewCard</code>, o las clases <code>t-card--overview</code> y <code>t-figs</code>): en la cabeza, su nombre y, en la línea de detalle, su estado con símbolo y nombre y su regla; al final de la cabeza, sus ajustes; abajo, tres cifras de cómo va, cada una con su etiqueta." },
				{ type: 'demo', id: "overview-card", piece: "CardAct" },
				{ type: 'text', text: "En pausa, las cifras se quedan y el estado lo dice. Programada, no hay cifras: una línea dice cuándo empieza. Terminada, las cifras finales se quedan como resultado. Un nombre largo baja a dos líneas sin chocar con los ajustes." },
				{ type: 'rules', items: ["Los ajustes de la cosa van dentro de su tarjeta, al final de la cabeza, en terciaria y solo con el ícono, también cuando hay una sola: así nada cambia de lugar cuando llega la segunda. La cabecera de la página es para lo de la página.", "Una tarjeta lleva un solo botón de ícono: los ajustes de la cosa misma.", "El estado va con símbolo y nombre, sin relleno, en la línea de detalle, antes de la regla."] },
			]
		},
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
	which: { head: ["Need", "Use", "Level"], rows: [["Agrupar contenido en la página", "Card", "1"], ["Acciones sobre un elemento, desktop", "Menu", "2"], ["Acciones sobre un elemento, móvil", "Action sheet", "3"], ["Un paso corto sin salir de la pantalla: editar, elegir, filtrar", "Sheet", "3"], ["Confirmar una pérdida o una decisión que no se deshace", "Dialog", "3"]] },
	rules: ["Nunca una hoja sobre otra hoja: un paso más dentro de una hoja es una sección (Sheet states). Un diálogo sí puede abrirse sobre una hoja, para confirmar.", "El diálogo tiene título en pregunta, una línea de consecuencia y dos salidas: la acción y Cancelar.", "Toda superficie de nivel 3 se cierra con Escape, con el velo y con su botón de cerrar.", "Dentro de un menú los rellenos van en surface-inset; dentro de una tarjeta, en surface."]
};
