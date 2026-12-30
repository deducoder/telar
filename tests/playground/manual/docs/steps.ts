import type { Docs } from './types';

/** The page of Steps: where a process that moves on by itself is. The canvas draws an older one inside its board of navigation; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Steps"],
			blocks: [
				{ type: 'text', text: "En la pantalla del proceso, bajo el título que dice cómo va. El producto escribe el nombre de cada paso (<code>name</code>), un detalle si hace falta (<code>detail</code>) y elige su estado (<code>status</code>). Telar pone el símbolo y el color, y mueve la pieza cuando un paso cambia." },
				{ type: 'try', id: "try-steps", piece: "Steps" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Un proceso que avanza, junto a otras piezas." }]
		},
		{
			id: "vertical",
			level: 3,
			title: "On its process screen",
			blocks: [
				{ type: 'text', text: "Bajo el título que dice cómo va. Avanza hasta el final, o prueba qué pasa si el paso se detiene." },
				{ type: 'demo', id: "vertical", piece: "Steps" },
			]
		},
		{
			id: "horizontal",
			level: 3,
			title: "With little height",
			blocks: [
				{ type: 'text', text: "Una barra con los nombres abajo (<code>layout=\"horizontal\"</code>), para cuando hay poco alto. La barra dice cuánto se avanzó; solo el paso que se detuvo lleva símbolo." },
				{ type: 'demo', id: "horizontal", piece: "Steps" },
			]
		},
		{
			id: "compact",
			level: 3,
			title: "Away from its process",
			blocks: [
				{ type: 'text', text: "Para una pantalla que no es la del proceso (<code>layout=\"compact\"</code>). Trae su propia línea de texto: en qué paso va, qué lo detuvo y cuántos pasos son." },
				{ type: 'demo', id: "compact", piece: "Steps" },
			]
		},
		{
			id: "one-step",
			level: 3,
			title: "One step",
			blocks: [
				{ type: 'text', text: "Un proceso de un solo paso se dibuja sin línea. Cuando el paso se cumple, el proceso terminó: pasa directo a verde." },
				{ type: 'demo', id: "one-step", piece: "Steps" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "El paso actual en curso, con error, con aviso y en pausa, y el proceso terminado, en vertical y en compacta." },
				{ type: 'state-table', id: "try-steps", piece: "Steps" }
			]
		},
		{
			id: "when-it-stops",
			level: 2,
			title: "When it stops",
			blocks: [
				{ type: 'text', text: "Un error, un aviso o una pausa detienen el proceso. Solo el paso actual lo dice, con su símbolo y su color; los que ya se cumplieron conservan su palomita, en gris, y los que faltan siguen en espera." },
				{ type: 'table', head: ["Qué pasó", "status", "Cómo se ve", "Qué dice"], rows: [["Algo falló", "failed", "Su símbolo de error, en rojo", "con error"], ["Alguien tiene que hacer algo para seguir", "attention", "Su símbolo de aviso, en ámbar", "con aviso"], ["Alguien lo pausó", "paused", "El símbolo de pausa, en gris", "en pausa"]] },
				{ type: 'rules', items: [
					"<b>El rojo no es un aviso.</b> El rojo es solo para lo que falló.",
					"<b>Un aviso no solo informa.</b> Un aviso en un paso siempre detiene el proceso. Si solo informa, como «Tarda más de lo normal», el paso sigue en curso y el aviso va en su detalle.",
					"<b>Di cómo continuar.</b> El detalle del paso que se detuvo dice qué falta para seguir."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir en qué paso va un proceso que avanza solo", "Steps"], ["Decir cuánto va de algo que se mide", "Meter"], ["Decir el estado de una sola cosa", "Badge"], ["Llenar un formulario por partes", "Las secciones de una hoja"]] },
	rules: [
		"<b>Color solo en el paso actual.</b> Mientras falte un paso, el que está en curso va en azul y los que ya se cumplieron quedan en gris, con su palomita. El verde dice que todo el proceso terminó, y Telar lo pone solo.",
		"<b>El detalle, en una línea.</b> El detalle cabe en una línea: una hora, una fecha, qué falta. Si ocupa dos, la pieza crece y mueve lo que tiene abajo.",
		"<b>En horizontal, nombres cortos.</b> Si son largos, usa vertical: aquí una palabra que no cabe se corta y sigue en otra línea.",
		"<b>En horizontal no se ve el detalle.</b> Si la persona lo necesita, usa vertical.",
		"<b>Compacta, va sola.</b> No dentro de un aviso: ya trae su fondo y su texto.",
		"<b>Nadie llena los pasos.</b> Steps es para procesos de 3 a 5 pasos que avanzan solos. Si la persona llena los pasos, es otra cosa: secciones de una hoja.",
		"<b>Nombra el paso, no el avance.</b> El nombre dice el paso en pocas palabras y no cambia cuando el paso avanza: «Revisión», no «Revisando».",
		"<b>Manda solo lo que aplica.</b> Un paso que no aplica no se manda. Si se queda en la lista, el proceso nunca llega a verde.",
		"<b>No es un medidor.</b> Los tramos separados la distinguen del medidor: el medidor es continuo y dice cuánto; Steps va por tramos y dice en qué paso.",
		"<b>También se oye en orden.</b> Un lector de pantalla oye la lista en orden, el estado de cada paso con palabras y cuál es el actual. Si ningún título dice de qué son los pasos, lo dice <code>label</code>."
	]
};
