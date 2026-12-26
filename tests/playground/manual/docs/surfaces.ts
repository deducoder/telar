import type { Docs } from './types';

/** The page of Cards: the cards of the board 05 Surfaces, which also held the menu and the action sheet of Menus and the dialog of Dialog: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "card",
			level: 2,
			title: "Card",
			components: ["Card"],
			blocks: [
				{ type: 'text', text: "Una caja para un tema, con tres partes que siempre van en el mismo orden: cabecera (<code>title</code>, <code>detail</code>, <code>status</code> y <code>options</code>), contenido, lo que el producto escriba dentro, y acciones (<code>actions</code>). Cada parte es opcional." },
				{ type: 'demo', id: "card", piece: "Card", caption: "Quita y pon sus partes." },
				{ type: 'rules', items: [
					"<b>Una tarjeta habla de una sola cosa.</b> Si son muchas parecidas y basta con leer su nombre, son filas de una lista.",
					"<b>Sin alto fijo.</b> Mide lo que su contenido."
				] },
			]
		},
		{
			id: "opens-its-detail",
			level: 2,
			title: "Opens its detail",
			blocks: [
				{ type: 'text', text: "Con <code>href</code>, la tarjeta se toca en cualquier parte para abrir su detalle. No lleva flecha, línea ni texto de acción: el fondo de toda la tarjeta cambia al pasar el cursor o al presionarla." },
				{ type: 'demo', id: "opens-its-detail", piece: "Card" },
				{ type: 'rules', items: [
					"<b>Elige una de dos.</b> Una tarjeta tiene botones o abre su detalle, no las dos cosas. Si una con botones también necesita su detalle, va en sus opciones.",
					"<b>Todas iguales.</b> En una misma lista, todas las tarjetas abren su detalle o ninguna. Como no hay flecha, mezclarlas obliga a adivinar cuál abre.",
					"<b>Una tarjeta va sin flecha.</b> La flecha «›» es de las filas.",
					"<b>Nada más se toca.</b> Su contenido no lleva botones ni enlaces. Solo sus opciones se tocan aparte.",
					"<b>Un título que se entienda solo.</b> Un lector de pantalla oye un solo enlace, con el título como nombre. Por eso el título dice de qué es: «Mural del centro», no «Ver más»."
				] },
			]
		},
		{
			id: "card-with-actions",
			level: 2,
			title: "Card with actions",
			blocks: [
				{ type: 'text', text: "Una tarjeta que muestra algo por atender y deja actuar sin abrirlo. Se lee en tres pasos: qué es, qué contiene y qué sigue." },
				{ type: 'demo', id: "card-with-actions", piece: "Card" },
				{ type: 'rules', items: [
					"<b>Solo el espacio separa.</b> Las partes se separan con 16, sin líneas ni ícono de tipo.",
					"<b>Un bloque que agrupa.</b> Radio 28 y relleno 20, como bloque que agrupa piezas.",
					"<b>Solo pesa el total.</b> La cantidad va en muted en la misma línea que el nombre; solo el importe del total va en 500.",
					"<b>Dos botones, no más.</b> Lleva a lo más dos botones: el siguiente paso en primario y, solo si la tarjeta hace una pregunta, la otra respuesta como botón de texto, del mismo ancho. Un solo botón va a todo el ancho.",
					"<b>Decir que no, sin rojo.</b> Responder una pregunta (Rechazar) no es destructivo: va como botón de texto, sin rojo. Cancelar, eliminar y editar van en las opciones de la cabecera, y lo destructivo se confirma con un diálogo.",
					"<b>Sin pendientes, sin botones.</b> Sin acciones pendientes, la tarjeta termina en su contenido. Su estado va con símbolo y nombre, sin relleno, antes del detalle.",
					"<b>El toque, en el botón.</b> Una tarjeta con botones no se toca toda: se toca solo el botón."
				] },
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
				{ type: 'text', text: "La tarjeta con acciones a alto fijo de 252 (<code>fixed</code>), igual en teléfono, tablet y escritorio." },
				{ type: 'rules', items: [
					"<b>Siempre las mismas partes.</b> Encabezado, una línea con lo que contiene (cortada con puntos), total con su ayuda y, abajo, sus acciones o una ayuda.",
					"<b>Se ve cuál está abierta.</b> La abierta lleva el contorno del acento."
				] },
				{ type: 'text', text: "<code>fixed</code>, <code>t-card--fixed</code> y <code>t-card-clip</code> se quitan en la v0.16.0, con el contorno de acento de la tarjeta abierta. Mientras tanto se ven igual." },
				{ type: 'demo', id: "fixed-card", piece: "Card" },
			]
		},
		{
			id: "overview-card",
			level: 2,
			title: "Overview card",
			components: ["OverviewCard"],
			blocks: [
				{ type: 'text', text: "Dice cómo va algo que la persona tiene funcionando (<code>OverviewCard</code>, o las clases <code>t-card--overview</code> y <code>t-figs</code>)." },
				{ type: 'rules', items: [
					"<b>Arriba, quién es y cómo está.</b> En la cabeza va su nombre y, en la línea de detalle, su estado con símbolo y nombre y su regla; al final de la cabeza, sus ajustes.",
					"<b>Abajo, tres cifras.</b> Dicen cómo va, cada una con su etiqueta."
				] },
				{ type: 'text', text: "<code>OverviewCard</code> se quita en la v0.16.0: usa <code>Card</code> y <code>Figures</code>, que tienen su página. Mientras tanto funciona igual." },
				{ type: 'demo', id: "overview-card", piece: "CardAct" },
				{ type: 'text', text: "En pausa, las cifras se quedan y el estado lo dice. Programada, no hay cifras: una línea dice cuándo empieza. Terminada, las cifras finales se quedan como resultado. Un nombre largo baja a dos líneas sin chocar con los ajustes." },
				{ type: 'rules', items: [
					"<b>Los ajustes, en su tarjeta.</b> Los ajustes de la cosa van dentro de su tarjeta, al final de la cabeza, en terciaria y solo con el ícono, también cuando hay una sola: así nada cambia de lugar cuando llega la segunda. La cabecera de la página es para lo de la página.",
					"<b>Nada más que los ajustes.</b> Una tarjeta lleva un solo botón de ícono: los ajustes de la cosa misma.",
					"<b>El estado se ve primero.</b> El estado va con símbolo y nombre, sin relleno, en la línea de detalle, antes de la regla."
				] },
			]
		},
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Agrupar contenido en la página", "Card", "1"]] },
	rules: [
		"<b>Nunca del color de la tarjeta.</b> Dentro de una tarjeta los rellenos van en surface."
	]
};
