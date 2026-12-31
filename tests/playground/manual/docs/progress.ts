import type { Docs } from './types';

/** The page of Progress: what goes on to an end. The canvas draws only the bar of the meter; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Progress"],
			blocks: [
				{ type: 'text', text: "Para algo que avanza solo y termina, como subir unas fotos. El producto dice qué avanza (<code>label</code>), cuánto lleva (<code>value</code>) y cómo se lee (<code>valueLabel</code>). Telar pone el color y el símbolo." },
				{ type: 'try', id: "try-progress", piece: "Progress" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que avanza, junto a lo que la persona puede hacer." }]
		},
		{
			id: "with-buttons",
			level: 3,
			title: "With buttons",
			blocks: [
				{ type: 'text', text: "Avanza hasta el final, o prueba qué pasa si falla." },
				{ type: 'demo', id: "progress", piece: "Progress" },
			]
		},
		{
			id: "without-a-value",
			level: 3,
			title: "Without a value",
			blocks: [
				{ type: 'text', text: "Cuando no se sabe cuánto falta, no mandes <code>value</code>: un tramo de la barra pasa una y otra vez para decir que sigue en marcha." },
				{ type: 'demo', id: "without-a-value", piece: "Progress" },
			]
		},
		{
			id: "when-it-ends",
			level: 3,
			title: "When it ends",
			blocks: [
				{ type: 'text', text: "El final no se oye: si la persona tiene que enterarse, dilo con un Notice o un Toast." },
				{ type: 'demo', id: "when-it-ends", piece: "Progress" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Avanza, terminó o falló. La barra no responde al toque." },
				{ type: 'state-table', id: "try-progress", piece: "Progress" },
				{ type: 'table', head: ["Qué pasa", "Qué recibe", "Cómo se ve"], rows: [["Avanza", "value menor que max", "Azul"], ["Terminó", "value igual a max", "Verde, con su símbolo de hecho"], ["Falló", "error", "Rojo, con su símbolo de error, y la barra se queda donde iba"]] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir cuánto falta para que algo termine", "Progress"], ["Decir cuánto hay de un total que no termina", "Meter"], ["Decir en qué paso va un proceso", "Steps"], ["Mostrar que una acción espera, en el mismo botón", "Button con busy"], ["Mostrar la forma de lo que va a cargar", "Skeleton"]] },
	rules: [
		"<b>Siempre es una barra.</b> El círculo que gira queda solo dentro de un botón que está trabajando, porque se confunde con el paso en curso de Steps.",
		"<b>El color nunca va solo.</b> El final y el error llevan su símbolo y su palabra.",
		"<b>El final no se oye.</b> Un lector de pantalla oye qué avanza y cuánto lleva, pero no avisa cuando termina. Si la persona tiene que enterarse, dilo con un Toast o un Notice.",
		"<b>Sin máximo, son 100.</b> Si no dices dónde termina (<code>max</code>), termina en 100.",
		"<b>El número no basta.</b> Al terminar, cambia <code>valueLabel</code> por una palabra: «Listo» se entiende mejor que «100 %».",
		"<b>El error, muy corto.</b> El error (<code>error</code>) dice qué pasó en dos o tres palabras y toma el lugar del valor. Cómo resolverlo va aparte, en un botón o en un aviso.",
		"<b>El nombre lo explica.</b> El nombre dice por sí solo qué pasa: «Preparando tu archivo». Para quien pidió menos movimiento la barra se queda quieta a la mitad, y el texto es lo único que lo explica.",
		"<b>Un avance de verdad.</b> En cuanto se sepa cuánto falta, manda <code>value</code>. Nunca inventes un avance."
	]
};
