import type { Docs } from './types';

/** The page of Cards: the cards of the board 05 Surfaces, which also held the menu, the action sheet and the dialog of Menus and dialogs: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import Card from 'telar/components/Card.svelte';",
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
				{ type: 'rules', items: ["Anatomía: cabecera (título en sans 500, una línea de meta debajo y, a la derecha, opciones en plain o la insignia de estado), contenido, total con su ayuda y pie. Las zonas se separan con 16, sin filetes ni icono de tipo.", "Radio 28 y relleno 20, como bloque que agrupa piezas. La cantidad va en muted en la misma línea que el nombre; solo el importe del total va en 500.", "El pie lleva a lo más dos botones: el siguiente paso en primario y, solo si la tarjeta hace una pregunta, la otra respuesta en secundario, del mismo ancho. Un solo botón va a todo el ancho.", "Responder una pregunta (Rechazar) no es destructivo: va en secundario, sin rojo. Cancelar, eliminar y editar van en el menú de la cabecera, y lo destructivo se confirma con un diálogo. Es la misma regla de la hoja.", "Sin acciones pendientes, la tarjeta no tiene pie y su estado va como insignia en la cabecera.", "Una tarjeta con botones no es tocable en sí: un solo destino por gesto."] },
			]
		},
		{
			id: "fixed-card",
			level: 2,
			title: "Fixed card",
			blocks: [
				{ type: 'text', text: "La tarjeta con acciones (05 Surfaces) a alto fijo de 252, igual en teléfono, tablet y escritorio: encabezado, una línea con lo que contiene (cortada con puntos), total con su ayuda y, abajo, sus acciones o una ayuda. Toda la tarjeta se toca para abrir el detalle; sus botones actúan sin abrirla. La abierta lleva el contorno del acento." },
				{ type: 'demo', id: "fixed-card", piece: "Card" },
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
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Agrupar contenido en la página", "Card", "1"]] },
	rules: ["Dentro de una tarjeta los rellenos van en surface."]
};
