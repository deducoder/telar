import type { Docs } from './types';

/** The page of Tabs: the control that changes the content inside a page. The canvas does not draw it. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Tabs"],
			blocks: [
				{ type: 'text', text: "Cada pestaña lleva su nombre (<code>label</code>) y su contenido (<code>content</code>). Al tocar una, lo anterior sale hacia el lado contrario y lo nuevo llega desde el lado de su pestaña. Con el teclado, las flechas pasan de una a otra." },
				{ type: 'try', id: "try-tabs", piece: "Tabs" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "El contenido de una página repartido en pestañas, junto a otras piezas." }]
		},
		{
			id: "in-a-detail",
			level: 3,
			title: "In a detail",
			blocks: [
				{ type: 'text', text: "Escribe una nota, pasa a otra pestaña y regresa: lo que escribiste sigue ahí." },
				{ type: 'demo', id: "in-a-detail", piece: "Tabs" },
			]
		},
		{
			id: "in-a-card",
			level: 3,
			title: "In a card",
			blocks: [
				{ type: 'text', text: "Dentro de una tarjeta, las pestañas cambian solo lo que está debajo de ellas." },
				{ type: 'demo', id: "in-a-card", piece: "Tabs" },
			]
		},
		{
			id: "under-a-head",
			level: 3,
			title: "Under a head",
			blocks: [
				{ type: 'text', text: "Debajo de la cabecera, cada pestaña con su lista." },
				{ type: 'demo', id: "under-a-head", piece: "Tabs" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Las pestañas en reposo, señaladas, presionadas y con foco; la elegida se distingue en todas." },
				{ type: 'state-table', id: "try-tabs", piece: "Tabs" }
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Cambiar el contenido dentro de la misma página", "Tabs"], ["Cambiar entre páginas hermanas, cada una con su dirección", "LinkSelector"], ["Elegir un valor entre pocas opciones", "OptionGroup"], ["Ir a los lugares principales", "TabBar"]] },
	rules: [
		"<b>De dos a cuatro pestañas.</b> Con nombres de una o dos palabras que digan qué hay en cada una.",
		"<b>Siempre en un renglón.</b> Las que no caben se quedan en una sola línea que se desplaza de lado; nunca se parten en dos renglones.",
		"<b>Primero la más usada.</b> La primera es la que más se usa, y es la que se ve al llegar.",
		"<b>Lo que se compara, junto.</b> Lo que la persona necesita comparar no va en pestañas distintas: va a la vista, junto.",
		"<b>Los pasos no son pestañas.</b> Un paso que hay que completar antes del siguiente no es una pestaña."
	]
};
