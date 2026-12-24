import type { Docs } from './types';

/** The page of Cards: the cards of the board 05 Surfaces, which also held the menu and the action sheet of Menus and the dialog of Dialog: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import Card from 'telar/components/Card.svelte';",
	sections: [
		{
			id: "card",
			level: 2,
			title: "Card",
			blocks: [
				{ type: 'text', text: "Una caja para un tema, con tres partes que siempre van en el mismo orden: cabecera (<code>title</code>, <code>detail</code>, <code>status</code> y <code>options</code>), contenido, lo que el producto escriba dentro, y acciones (<code>actions</code>). Cada parte es opcional." },
				{ type: 'demo', id: "card", piece: "Card", caption: "Quita y pon sus partes." },
				{ type: 'rules', items: ["Una tarjeta habla de una sola cosa. Si son muchas parecidas y basta con leer su nombre, son filas de una lista.", "Mide lo que su contenido."] },
			]
		},
		{
			id: "opens-its-detail",
			level: 2,
			title: "Opens its detail",
			blocks: [
				{ type: 'text', text: "Con <code>href</code>, la tarjeta se toca en cualquier parte para abrir su detalle. No lleva flecha, línea ni texto de acción: el fondo de toda la tarjeta cambia al pasar el cursor o al presionarla." },
				{ type: 'demo', id: "opens-its-detail", piece: "Card" },
				{ type: 'rules', items: ["Una tarjeta tiene botones o abre su detalle, no las dos cosas. Si una con botones también necesita su detalle, va en sus opciones.", "En una misma lista, todas las tarjetas abren su detalle o ninguna. Como no hay flecha, mezclarlas obliga a adivinar cuál abre.", "La flecha «›» es de las filas.", "Su contenido no lleva botones ni enlaces. Solo sus opciones se tocan aparte.", "Un lector de pantalla oye un solo enlace, con el título como nombre. Por eso el título dice de qué es: «Mural del centro», no «Ver más»."] },
			]
		},
		{
			id: "card-with-actions",
			level: 2,
			title: "Card with actions",
			blocks: [
				{ type: 'text', text: "Una tarjeta que muestra algo por atender y deja actuar sin abrirlo. Se lee en tres pasos: qué es, qué contiene y qué sigue." },
				{ type: 'demo', id: "card-with-actions", piece: "Card" },
				{ type: 'rules', items: ["Las partes se separan con 16, sin líneas ni ícono de tipo.", "Radio 28 y relleno 20, como bloque que agrupa piezas. La cantidad va en muted en la misma línea que el nombre; solo el importe del total va en 500.", "Lleva a lo más dos botones: el siguiente paso en primario y, solo si la tarjeta hace una pregunta, la otra respuesta como botón de texto, del mismo ancho. Un solo botón va a todo el ancho.", "Responder una pregunta (Rechazar) no es destructivo: va como botón de texto, sin rojo. Cancelar, eliminar y editar van en las opciones de la cabecera, y lo destructivo se confirma con un diálogo.", "Sin acciones pendientes, la tarjeta termina en su contenido. Su estado va con símbolo y nombre, sin relleno, antes del detalle.", "Una tarjeta con botones no se toca toda: se toca solo el botón."] },
			]
		},
		{
			id: "brand-tints",
			level: 2,
			title: "Brand tints",
			blocks: [
				{ type: 'text', text: "Los tres tintes de marca sirven para separar bloques de lectura, nunca para el acento." },
				{ type: 'text', text: "Los tintes de marca (<code>t-card--anil</code>, <code>t-card--teja</code> y <code>t-card--encino</code>) se quitan en la v0.16.0. Mientras tanto se ven igual." },
				{ type: 'demo', id: "brand-tints", piece: "Card" },
			]
		},
		{
			id: "fixed-card",
			level: 2,
			title: "Fixed card",
			blocks: [
				{ type: 'text', text: "La tarjeta con acciones a alto fijo de 252 (<code>fixed</code>), igual en teléfono, tablet y escritorio: encabezado, una línea con lo que contiene (cortada con puntos), total con su ayuda y, abajo, sus acciones o una ayuda. La abierta lleva el contorno del acento." },
				{ type: 'text', text: "<code>fixed</code>, <code>t-card--fixed</code> y <code>t-card-clip</code> se quitan en la v0.16.0, con el contorno de acento de la tarjeta abierta. Mientras tanto se ven igual." },
				{ type: 'demo', id: "fixed-card", piece: "Card" },
			]
		},
		{
			id: "overview-card",
			level: 2,
			title: "Overview card",
			blocks: [
				{ type: 'text', text: "Dice cómo va algo que la persona tiene funcionando (<code>OverviewCard</code>, o las clases <code>t-card--overview</code> y <code>t-figs</code>): en la cabeza, su nombre y, en la línea de detalle, su estado con símbolo y nombre y su regla; al final de la cabeza, sus ajustes; abajo, tres cifras de cómo va, cada una con su etiqueta." },
				{ type: 'text', text: "<code>OverviewCard</code> se quita en la v0.16.0: usa <code>Card</code> y <code>Figures</code>, que tienen su página. Mientras tanto funciona igual." },
				{ type: 'demo', id: "overview-card", piece: "CardAct" },
				{ type: 'text', text: "En pausa, las cifras se quedan y el estado lo dice. Programada, no hay cifras: una línea dice cuándo empieza. Terminada, las cifras finales se quedan como resultado. Un nombre largo baja a dos líneas sin chocar con los ajustes." },
				{ type: 'rules', items: ["Los ajustes de la cosa van dentro de su tarjeta, al final de la cabeza, en terciaria y solo con el ícono, también cuando hay una sola: así nada cambia de lugar cuando llega la segunda. La cabecera de la página es para lo de la página.", "Una tarjeta lleva un solo botón de ícono: los ajustes de la cosa misma.", "El estado va con símbolo y nombre, sin relleno, en la línea de detalle, antes de la regla."] },
			]
		},
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Agrupar contenido en la página", "Card", "1"]] },
	rules: ["Dentro de una tarjeta los rellenos van en surface."]
};
