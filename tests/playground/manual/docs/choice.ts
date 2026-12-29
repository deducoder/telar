import type { Docs } from './types';

/** The page of Choice: to choose one option or several of a list. The canvas draws its rows inside its board of selection; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Choice"],
			blocks: [
				{ type: 'text', text: "Las opciones son filas de un grupo, con su nombre a la izquierda y un círculo a la derecha. Toda la fila se toca. La segunda línea (<code>detail</code>) dice qué hace la opción, cuánto cuesta o por qué no se puede elegir. Lo elegido se cambia, pero no se quita." },
				{ type: 'try', id: "try-choice", piece: "Choice" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [
				{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." },
			]
		},
		{
			id: "with-a-total",
			level: 3,
			title: "With a total",
			blocks: [
				{ type: 'text', text: "El precio va en la segunda línea de cada opción, y lo que se paga hoy cambia al elegir." },
				{ type: 'demo', id: "with-a-total", piece: "Choice" },
			]
		},
		{
			id: "several",
			level: 3,
			title: "Several options",
			blocks: [
				{ type: 'text', text: "Con <code>multiple</code> cada opción lleva un cuadro y se pueden elegir varias. Con <code>all</code>, una primera fila las marca todas o las desmarca; si solo hay algunas, su cuadro queda a medias. Toca «Todos» y después quita uno." },
				{ type: 'demo', id: "several", piece: "Choice" },
			]
		},
		{
			id: "more-than-six",
			level: 3,
			title: "More than six",
			blocks: [
				{ type: 'text', text: "Con <code>multiple</code> y más de seis opciones queda una sola fila que dice las elegidas y abre todas: en una hoja en un teléfono y en un diálogo en una tableta o una computadora. Para elegir una entre más de seis usa Select." },
				{ type: 'demo', id: "more-than-six", piece: "Choice" },
			]
		},
		{
			id: "error",
			level: 3,
			title: "Error",
			blocks: [
				{ type: 'text', text: "El error es de todo el grupo. Sale debajo al salir de él o al enviar el formulario, y se quita al elegir. Envía sin elegir y después elige una." },
				{ type: 'demo', id: "error", piece: "Choice" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos: la segunda opción es la que cambia. El error es de todo el grupo." },
				{ type: 'state-table', id: "try-choice", piece: "Choice" },
			]
		},
		{
			id: "fields",
			level: 2,
			title: "Fields of an option",
			blocks: [
				{ type: 'text', text: "Una opción que pide más datos los lleva en <code>fields</code>. Se abren dentro del grupo, debajo de su fila, cuando se elige, y se cierran al elegir otra. Lo que queda cerrado no se envía." },
				{ type: 'text', text: "Cambia de opción y mira cómo se abren unos campos y se cierran los otros." },
				{ type: 'demo', id: "fields", piece: "Choice" },
				{ type: 'rules', items: [
					"<b>Pocos campos.</b> Pide solo lo que esa opción necesita: uno a tres campos.",
					"<b>Un círculo basta.</b> Los campos no llevan contorno ni otra marca: el círculo ya dice cuál opción los pidió.",
					"<b>Más de seis también se ven.</b> Con campos, las opciones siempre se quedan a la vista, aunque sean más de seis."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Elegir una opción de una lista en un formulario", "Choice"], ["Elegir varias opciones de una lista en un formulario", "Choice con multiple"], ["Elegir una de una lista cerrada, sin tenerlas todas a la vista", "Select"], ["Encontrar una opción entre decenas o cientos", "Autocomplete"], ["Aceptar una sola cosa, como unos términos", "Checkbox"], ["Prender o apagar algo que aplica ya", "Switch"], ["Cambiar entre dos a cuatro opciones cortas", "OptionGroup"]] },
	rules: [
		"<b>Lo elegido espera a Guardar.</b> Si aplica al tocarlo, es Switch.",
		"<b>Se explica, no se esconde.</b> Una opción que no se puede elegir se queda a la vista, apagada, y su segunda línea dice por qué.",
		"<b>El precio, en la segunda línea.</b> Nada va a la derecha de una opción más que su círculo o su cuadro: un precio o un plazo va en la segunda línea.",
		"<b>La más elegida, primero.</b> Pon primero la opción que más se elige."
	]
};
