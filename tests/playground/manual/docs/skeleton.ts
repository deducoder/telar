import type { Docs } from './types';

/** The page of Skeleton: the shape of what is to come. The canvas drew it in Feedback; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Skeleton"],
			blocks: [
				{ type: 'text', text: "Guarda el lugar de lo que carga con la forma de lo que va a llegar (<code>shape</code>) y, en un rectángulo, con sus esquinas (<code>radius</code>). El producto dice cuánto mide (<code>width</code> y <code>height</code>): un número es en px y un texto es cualquier medida de CSS." },
				{ type: 'try', id: "try-skeleton", piece: "Skeleton" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Con la forma de lo que viene, junto a otras piezas." }]
		},
		{
			id: "in-a-list",
			level: 3,
			title: "In a list",
			blocks: [
				{ type: 'text', text: "Cada forma ocupa el lugar de su imagen y de sus dos líneas. Apaga <b>Cargando</b>: llegan los datos y nada se mueve." },
				{ type: 'demo', id: "in-a-list", piece: "Skeleton" },
			]
		},
		{
			id: "in-a-card",
			level: 3,
			title: "In a card",
			blocks: [
				{ type: 'text', text: "En una tarjeta con foto, el bloque toma la proporción de la foto con <code>aspect-ratio</code>, así mide bien en cualquier ancho." },
				{ type: 'demo', id: "in-a-card", piece: "Skeleton" },
			]
		},
		{
			id: "in-a-text",
			level: 3,
			title: "In a text",
			blocks: [
				{ type: 'text', text: "Un texto de varias líneas termina en una más corta, como un párrafo." },
				{ type: 'demo', id: "in-a-text", piece: "Skeleton" },
			]
		},
		{
			id: "in-people",
			level: 3,
			title: "In people",
			blocks: [
				{ type: 'text', text: "La foto redonda de una persona es un círculo: le basta una medida. Debajo va la línea de su nombre." },
				{ type: 'demo', id: "in-people", piece: "Skeleton" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Las cuatro formas. Tienen un solo estado: pulsan mientras se espera, y para quien pidió menos movimiento quedan quietas." },
				{ type: 'state-table', id: "try-skeleton", piece: "Skeleton" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Mostrar la forma de lo que va a cargar", "Skeleton"], ["Decir cuánto falta para que algo termine, o abrir algo que aún no tiene forma", "Progress"], ["Mostrar que una acción espera, en el mismo botón", "Button con busy"], ["Revisar un dato que se acaba de escribir", "Field con checking"], ["Esperar menos de un segundo", "Nada"]] },
	rules: [
		"<b>La forma de lo que viene.</b> La forma es la de lo que va a llegar: un rectángulo con las esquinas de una tarjeta o de una foto, un círculo para una persona o una línea para un texto.",
		"<b>Su tamaño y su lugar.</b> El esqueleto mide lo mismo que lo que va a llegar y va donde va a ir, para que al llegar nada salte.",
		"<b>El contenedor lo dice.</b> Un lector de pantalla no oye el esqueleto: marca con <code>aria-busy</code> lo que está cargando y di en palabras qué se carga, en un texto que se anuncie.",
		"<b>Solo donde habrá algo.</b> No dibujes más formas que las cosas que caben a la vista.",
		"<b>Lo que ya se sabe, se muestra.</b> Un título o un botón que no dependen de la carga van tal cual, sin esqueleto."
	]
};
