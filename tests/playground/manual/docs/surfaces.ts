import type { Docs } from './types';

/** The page of Card: a box for one thing, with its actions or to open its detail. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Card"],
			blocks: [
				{ type: 'text', text: "Una caja para un tema, con tres partes que siempre van en el mismo orden: cabecera (<code>title</code>, <code>detail</code>, <code>status</code> y <code>options</code>), contenido, lo que el producto escriba dentro, y acciones (<code>actions</code>). Cada parte es opcional." },
				{ type: 'try', id: "try-card", piece: "Card" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que lleva en cada caso, junto a otras piezas." }]
		},
		{
			id: "card-with-actions",
			level: 3,
			title: "Card with actions",
			blocks: [
				{ type: 'text', text: "Una pregunta lleva dos respuestas del mismo ancho; la que avanza va en primario, a la derecha." },
				{ type: 'demo', id: "card-with-actions", piece: "Card" },
			]
		},
		{
			id: "one-next-step",
			level: 3,
			title: "One next step",
			blocks: [
				{ type: 'text', text: "Un paso lleva un solo primario a todo el ancho. Lo excepcional vive en las opciones de la cabecera." },
				{ type: 'demo', id: "one-next-step", piece: "Card" },
			]
		},
		{
			id: "finished",
			level: 3,
			title: "Finished",
			blocks: [
				{ type: 'text', text: "Ya terminada no lleva acciones; el estado va antes del detalle." },
				{ type: 'demo', id: "finished", piece: "Card" },
			]
		},
		{
			id: "opens-its-detail",
			level: 3,
			title: "Opens its detail",
			blocks: [
				{ type: 'text', text: "Con <code>href</code>, la tarjeta se toca en cualquier parte para abrir su detalle." },
				{ type: 'demo', id: "opens-its-detail", piece: "Card" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Solo cambia la que abre su detalle: el fondo de toda la tarjeta, al pasar el cursor o al presionarla." },
				{ type: 'state-table', id: "try-card", piece: "Card" }
			]
		},
		{
			id: "when-it-asks-for-something",
			level: 2,
			title: "When it asks for something",
			blocks: [
				{ type: 'text', text: "Una tarjeta con acciones muestra algo por atender y deja actuar sin abrirlo. Se lee en tres pasos: qué es, qué contiene y qué sigue." },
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
			id: "when-it-opens-its-detail",
			level: 2,
			title: "When it opens its detail",
			blocks: [
				{ type: 'text', text: "No lleva flecha, línea ni texto de acción: toda la tarjeta es el enlace." },
				{ type: 'rules', items: [
					"<b>Elige una de dos.</b> Una tarjeta tiene botones o abre su detalle, no las dos cosas. Si una con botones también necesita su detalle, va en sus opciones.",
					"<b>Todas iguales.</b> En una misma lista, todas las tarjetas abren su detalle o ninguna. Como no hay flecha, mezclarlas obliga a adivinar cuál abre.",
					"<b>Una tarjeta va sin flecha.</b> La flecha «›» es de las filas.",
					"<b>Nada más se toca.</b> Su contenido no lleva botones ni enlaces. Solo sus opciones se tocan aparte.",
					"<b>Un título que se entienda solo.</b> Un lector de pantalla oye un solo enlace, con el título como nombre. Por eso el título dice de qué es: «Mural del centro», no «Ver más»."
				] },
			]
		},
	],
	which: { head: ["Need", "Use", "Level"], rows: [["Agrupar contenido en la página", "Card", "1"], ["Muchas cosas parecidas, que basta con leer por su nombre", "List", "1"], ["Un paso corto sin salir de la pantalla, en el teléfono", "Sheet", "3"], ["El mismo paso, en tableta y computadora", "Dialog", "3"]] },
	rules: [
		"<b>Una tarjeta habla de una sola cosa.</b> Si son muchas parecidas y basta con leer su nombre, son filas de una lista.",
		"<b>Sin alto fijo.</b> Mide lo que su contenido.",
		"<b>Nunca del color de la tarjeta.</b> Dentro de una tarjeta los rellenos van en surface."
	]
};
