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
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Agrupar contenido en la página", "Card", "1"]] },
	rules: [
		"<b>Nunca del color de la tarjeta.</b> Dentro de una tarjeta los rellenos van en surface."
	]
};
