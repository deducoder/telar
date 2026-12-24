import type { Docs } from './types';

/** The page of Steps: where a process that moves on by itself is. The canvas draws an older one inside its board of navigation; here it has its own page. */
export const docs: Docs = {
	import: "import Steps from 'telar/components/Steps.svelte';",
	sections: [
		{
			id: "vertical",
			level: 2,
			title: "Vertical",
			blocks: [
				{ type: 'text', text: "En la pantalla del proceso, bajo el título que dice cómo va. El producto escribe el nombre de cada paso (<code>name</code>), un detalle si hace falta (<code>detail</code>) y elige su estado (<code>status</code>). Telar pone el símbolo y el color, y mueve la pieza cuando un paso cambia." },
				{ type: 'demo', id: "vertical", piece: "Steps", caption: "Avanza hasta el final, o prueba qué pasa si el paso se detiene." },
				{ type: 'rules', items: ["Mientras falte un paso, los que ya se cumplieron van en azul. El verde dice que todo el proceso terminó, y Telar lo pone solo.", "El detalle cabe en una línea: una hora, una fecha, qué falta. Si ocupa dos, la pieza crece y mueve lo que tiene abajo."] },
			]
		},
		{
			id: "when-it-stops",
			level: 2,
			title: "When it stops",
			blocks: [
				{ type: 'text', text: "Un error, un aviso o una pausa detienen el proceso. Solo ese paso conserva su color; los demás pasan a gris y los que faltan dicen «En pausa». Al resolverse, el azul regresa." },
				{ type: 'table', head: ["Qué pasó", "status", "Cómo se ve", "Qué dice"], rows: [["Algo falló", "failed", "Su símbolo de error, en rojo", "con error"], ["Alguien tiene que hacer algo para seguir", "attention", "Su símbolo de aviso, en ámbar", "con aviso"], ["Alguien lo pausó", "paused", "El símbolo de pausa, en gris", "en pausa"]] },
				{ type: 'rules', items: ["El rojo es solo para lo que falló.", "Un aviso en un paso siempre detiene el proceso. Si solo informa, como «Tarda más de lo normal», el paso sigue en curso y el aviso va en su detalle.", "El detalle del paso que se detuvo dice qué falta para seguir."] },
			]
		},
		{
			id: "horizontal",
			level: 2,
			title: "Horizontal",
			blocks: [
				{ type: 'text', text: "Una barra con los nombres abajo (<code>layout=\"horizontal\"</code>), para cuando hay poco alto. La barra dice cuánto se avanzó; solo el paso que se detuvo lleva símbolo." },
				{ type: 'demo', id: "horizontal", piece: "Steps" },
				{ type: 'rules', items: ["En horizontal, nombres cortos. Si son largos, usa vertical: aquí una palabra que no cabe se corta y sigue en otra línea.", "En horizontal no se ve el detalle. Si la persona lo necesita, usa vertical."] },
			]
		},
		{
			id: "compact",
			level: 2,
			title: "Compact",
			blocks: [
				{ type: 'text', text: "Para una pantalla que no es la del proceso (<code>layout=\"compact\"</code>). Trae su propia línea de texto: en qué paso va, qué lo detuvo y cuántos pasos son." },
				{ type: 'demo', id: "compact", piece: "Steps" },
				{ type: 'rules', items: ["Va sola, no dentro de un aviso: ya trae su fondo y su texto."] },
			]
		},
		{
			id: "one-step",
			level: 2,
			title: "One step",
			blocks: [
				{ type: 'text', text: "Un proceso de un solo paso se dibuja sin línea. Cuando el paso se cumple, el proceso terminó: pasa directo a verde." },
				{ type: 'demo', id: "one-step", piece: "Steps" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir en qué paso va un proceso que avanza solo", "Steps"], ["Decir cuánto va de algo que se mide", "Meter"], ["Decir el estado de una sola cosa", "Badge"], ["Seguir un proceso mientras se usa otra pantalla", "Tracker compact"], ["Llenar un formulario por partes", "Las secciones de una hoja"]] },
	rules: ["Steps es para procesos de 3 a 5 pasos que avanzan solos. Si la persona llena los pasos, es otra cosa: secciones de una hoja.", "El nombre dice el paso en pocas palabras y no cambia cuando el paso avanza: «Revisión», no «Revisando».", "Un paso que no aplica no se manda. Si se queda en la lista, el proceso nunca llega a verde.", "Los tramos separados la distinguen del medidor: el medidor es continuo y dice cuánto; Steps va por tramos y dice en qué paso.", "Un lector de pantalla oye la lista en orden, el estado de cada paso con palabras y cuál es el actual. Si ningún título dice de qué son los pasos, lo dice <code>label</code>."]
};
