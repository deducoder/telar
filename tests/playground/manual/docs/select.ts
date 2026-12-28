import type { Docs } from './types';

/** The page of Select: to choose one option of a closed list. The canvas does not draw it; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Select"],
			blocks: [
				{ type: 'text', text: "Un campo que dice lo elegido y abre una lista con todas las opciones. La forma suelta (<code>compact</code>) es solo el valor y su flecha, para una fila, una barra o una cabecera." },
				{ type: 'try', id: "try-select", piece: "Select" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." }]
		},
		{
			id: "in-a-header",
			level: 3,
			title: "In a header",
			blocks: [
				{ type: 'text', text: "Junto a un título, sin nombre a la vista: «Este mes» se entiende solo." },
				{ type: 'demo', id: "in-a-header", piece: "Select" },
			]
		},
		{
			id: "in-a-bar",
			level: 3,
			title: "In a bar",
			blocks: [
				{ type: 'text', text: "En una barra de filtros, cada valor dice de qué es: «Todos los estados», no «Todos»." },
				{ type: 'demo', id: "in-a-bar", piece: "Select" },
			]
		},
		{
			id: "in-a-row",
			level: 3,
			title: "In a row",
			blocks: [
				{ type: 'text', text: "La fila pone el nombre a la izquierda y la suelta va al final. Su lista sale desde la derecha." },
				{ type: 'demo', id: "in-a-row", piece: "Select" },
			]
		},
		{
			id: "in-a-form",
			level: 3,
			title: "In a form",
			blocks: [
				{ type: 'text', text: "Con <code>required</code>, el formulario no se envía sin elegir: guarda, y el campo dice qué falta." },
				{ type: 'demo', id: "in-a-form", piece: "Select" },
			]
		},
		{
			id: "long-value",
			level: 3,
			title: "Long value",
			blocks: [
				{ type: 'text', text: "Un valor que no cabe se corta antes de la flecha. En la lista de Telar se lee completo." },
				{ type: 'demo', id: "long-value", piece: "Select" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. El campo enfoca con su borde, igual que <code>Field</code>; la suelta, con el anillo por fuera, igual que el botón de texto." },
				{ type: 'state-table', id: "try-select", piece: "Select" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Elegir una de una lista cerrada, sin tenerlas todas a la vista", "Select"], ["Elegir una en una fila, una barra o una cabecera", "Select con compact"], ["Comparar hasta seis opciones antes de elegir, como planes o precios", "Choice"], ["Elegir varias, o una que abre sus propios campos", "Choice"], ["Cambiar entre dos a cuatro opciones cortas", "OptionGroup"], ["Encontrar una opción entre decenas o cientos", "Autocomplete"], ["Hacer algo, no elegir un valor", "Menu"]] },
	rules: [
		"<b>La lista depende del equipo.</b> En una computadora sale la de Telar. En un teléfono sale la suya, salvo que alguna opción lleve ícono o segunda línea.",
		"<b>Donde no se puede, la del navegador.</b> Un navegador que no dibuja la lista de Telar muestra la suya, solo con los nombres y la razón de las deshabilitadas.",
		"<b>Ya no se queda vacío.</b> Al elegir una, ya no se puede quitar, salvo que sea opcional.",
		"<b>Hay más si se ve media.</b> Una lista larga termina con una opción a la mitad.",
		"<b>También con el teclado.</b> Espacio abre la lista, las flechas la recorren, Enter elige y Escape cierra.",
		"<b>Si hay que comparar, a la vista.</b> Cuando la segunda línea es lo que decide, como un precio, usa Choice: hay teléfonos que solo muestran los nombres.",
		"<b>Un solo lugar para el ícono.</b> Va en el campo y dice de qué es, o en todas las opciones, si se reconocen sin leer.",
		"<b>La razón siempre va.</b> Una opción que no se puede elegir dice en su segunda línea por qué. Si nunca aplica, no la muestres.",
		"<b>En un orden que se espera.</b> De menos a más, por fecha o por alfabeto.",
		"<b>Elegir no hace nada más.</b> No abre ni lleva a otro lugar; para eso es Menu.",
		"<b>El error, junto a la suelta.</b> La suelta solo marca su orilla: el texto va en su fila o en un aviso."
	]
};
