import type { Docs } from './types';

/** The page of Autocomplete: the field that finds one option among many. The canvas does not draw it; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Autocomplete"],
			blocks: [
				{ type: 'text', text: "Un campo que se toca y muestra las opciones. Al escribir quedan solo las que tienen esas letras, sin fijarse en acentos ni en mayúsculas, y la parte que coincide sale más gruesa." },
				{ type: 'text', text: "Escribe «san» y luego «san l»: la lista cambia de alto sin brincar." },
				{ type: 'try', id: "try-autocomplete", piece: "Autocomplete" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." }]
		},
		{
			id: "in-a-form",
			level: 3,
			title: "In a form",
			blocks: [
				{ type: 'text', text: "El error sale al salir del campo o al enviar el formulario, que recibe el <code>value</code> de la opción y nunca lo escrito." },
				{ type: 'demo', id: "in-a-form", piece: "Autocomplete" },
			]
		},
		{
			id: "from-and-to",
			level: 3,
			title: "From and to",
			blocks: [
				{ type: 'text', text: "Dos campos con las mismas opciones. Cada etiqueta dice cuál es: «Ciudad de salida», no «Ciudad»." },
				{ type: 'demo', id: "from-and-to", piece: "Autocomplete" },
			]
		},
		{
			id: "no-results",
			level: 3,
			title: "No results",
			blocks: [
				{ type: 'text', text: "Cuando ninguna opción tiene lo escrito, la lista lo dice con el texto del producto (<code>emptyLabel</code>), que recibe esas letras. Repítelas y di qué puede hacer la persona. Escribe «xyz»: al salir, el campo vuelve a Comitán." },
				{ type: 'demo', id: "no-results", piece: "Autocomplete" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. La etiqueta, la ayuda, el error y lo opcional se ven como en Field." },
				{ type: 'state-table', id: "try-autocomplete", piece: "Autocomplete" },
			]
		},
		{
			id: "the-list",
			level: 2,
			title: "The list",
			blocks: [
				{ type: 'text', text: "Sale al tocar el campo y dice qué se puede elegir." },
				{ type: 'rules', items: [
					"<b>Encima y a su ancho.</b> La lista aparece encima del contenido, a 8 del campo y con su mismo ancho; si abajo no cabe, va arriba.",
					"<b>Cinco a la vista.</b> Se ven cinco opciones enteras y las demás se alcanzan deslizando.",
					"<b>Siempre se puede cambiar.</b> Al volver a un campo que ya tiene algo elegido salen todas las opciones, con esa a la vista. Lo que se escriba toma su lugar.",
					"<b>Solo queda una opción real.</b> Lo escrito que no es una opción no se queda: al salir, el campo vuelve a lo elegido. Si se borra todo, queda sin ninguna.",
					"<b>También con el teclado.</b> Con el teclado, las flechas pasan de una opción a otra, Enter elige la marcada y Escape cierra la lista.",
					"<b>Que se vea lo importante.</b> Un nombre que no cabe termina en «…». Pon al principio lo que lo distingue."
				] },
			]
		},
		{
			id: "from-the-server",
			level: 2,
			title: "From the server",
			blocks: [
				{ type: 'text', text: "Si las opciones son demasiadas para tenerlas en la página, las busca el producto. Con <code>onsearch</code>, el campo avisa lo que se escribe y la lista muestra las <code>options</code> que lleguen, tal como llegan." },
				{ type: 'text', text: "Aquí la respuesta tarda un momento a propósito." },
				{ type: 'demo', id: "from-the-server", piece: "Autocomplete" },
				{ type: 'rules', items: [
					"<b>Avisa que está buscando.</b> Mientras busca, <code>searching</code> es lo que dice la lista si todavía no hay nada que mostrar.",
					"<b>El producto decide cuándo buscar.</b> El campo avisa cada cambio. El producto decide cuánto esperar para no buscar con cada letra, y descarta la respuesta de un texto que ya cambió.",
					"<b>Enter espera la respuesta.</b> Mientras <code>searching</code> tenga texto, Enter no elige nada por su cuenta: las opciones a la vista son de lo que se escribió antes.",
					"<b>Lo guardado conserva su nombre.</b> Si lo elegido no viene en <code>options</code>, como al abrir algo ya guardado, <code>valueLabel</code> es su nombre."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Encontrar una opción entre decenas o cientos", "Autocomplete"], ["Elegir una de una lista cerrada, sin tenerlas todas a la vista", "Select"], ["Elegir de una lista que se lee de un vistazo", "Choice"], ["Escribir algo libre en una línea", "Field"], ["Buscar en todo el producto", "CommandPalette"]] },
	rules: [
		"<b>Para quien ya sabe.</b> Úsalo cuando la persona ya sabe qué busca, como su ciudad. Si tiene que comparar las opciones, usa Choice.",
		"<b>En un orden conocido.</b> Ordena las opciones como las buscaría la persona; casi siempre, por orden alfabético.",
		"<b>Di qué es lo que falta.</b> Los textos de la lista dicen de qué son: «No hay ciudades con…», no «Sin resultados»."
	]
};
