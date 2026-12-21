import type { Docs } from './types';

/** The page of the board 07 Feedback: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import 'telar/styles/telar.css';",
	sections: [

		{
			id: "notice",
			level: 2,
			title: "Notice",
			blocks: [
				{ type: 'text', text: "Un mensaje en la página que se queda hasta que la situación cambia. Cuatro tonos y una versión que se toca: un enlace cuando lleva a otra página, y un botón cuando hace algo ahí mismo, como pedir un permiso. Toca el último para verlo esperar." },
				{ type: 'demo', id: "notice", piece: "Notice" },
			]
		},
		{
			id: "empty-state",
			level: 2,
			title: "Empty state",
			blocks: [
				{ type: 'text', text: "Lo que se ve cuando no hay nada. Centrado porque es un bloque solo (10 Layout). Dice qué falta y ofrece el primer paso." },
				{ type: 'demo', id: "empty-state", piece: "Empty" },
				{ type: 'text', text: "En una pantalla de pestaña, el vacío de una lista se centra solo en el espacio entre los filtros y la barra de abajo." },
				{ type: 'demo', id: "empty-tab-screen", piece: "Empty", flush: true },
				{ type: 'device', screen: "empty", title: "Pantalla de pestaña con una lista vacía en un teléfono bajo", width: 375, height: 548, caption: "En un teléfono bajo se compacta: sin ícono y con menos aire, el mensaje y el botón a la vista." },
				{ type: 'rules', items: ["El vacío de una lista se centra solo en el espacio libre de su pantalla: es el último bloque del contenido y toma el aire de arriba y de abajo por igual.", "Su botón es la única primaria de la pantalla: crear en la cabecera va como botón de ícono.", "En un teléfono bajo donde no cabe centrado, se va el ícono antes que el botón: nunca el botón tapado por la barra."] },
			]
		},
		{
			id: "loading-and-progress",
			level: 2,
			title: "Loading and progress",
			blocks: [
				{ type: 'text', text: "El esqueleto respeta la forma de lo que viene. El medidor dice cuánto falta cuando se sabe." },
				{ type: 'demo', id: "loading-and-progress", piece: "Badge" },
			]
		},
		{
			id: "steps",
			level: 2,
			title: "Steps",
			blocks: [
				{ type: 'text', text: "Dónde va un proceso de pocos pasos que avanza solo: lo que ya pasó, lo que pasa ahora y lo que falta. Se mira, no se toca." },
				{ type: 'demo', id: "steps", piece: "Badge" },
				{ type: 'rules', items: ["Steps es para procesos de 3 a 5 pasos que avanzan solos. Si la persona llena los pasos, es otra cosa: secciones de una hoja.", "Segmented va bajo el título que dice el estado actual en voz, nunca sola. Tramos de 4 con 4 de separación, radio 999; hechos y actual en acento, pendientes en line. El nombre actual en texto y 500; los demás en muted, 12.", "Compact es la misma barra sin nombres, para un aviso en una pantalla que no es del proceso. El paso va en el texto del aviso (\"En revisión · paso 2 de 4\"), y el aviso lleva al seguimiento.", "Los tramos separados la distinguen del medidor: el medidor es continuo y dice cuánto; Steps es por tramos y dice en qué paso.", "Si el proceso se detiene, el tramo donde paró va en peligro con su nombre (Cancelada); los siguientes quedan vacíos.", "Es una lista ordenada con aria-current=\"step\" en el actual. En compact los nombres siguen en el código, ocultos a la vista."] },
			]
		},
	],
	which: { head: ["Situation", "Use"], rows: [["El estado de un elemento: solo el símbolo en una lista, con su nombre donde se lee", "Badge"], ["Un código que se muestra, dicta o escanea", "Code display; compact en una fila o tarjeta"], ["En qué paso va un proceso que avanza solo", "Steps; compact dentro de un notice fuera de su pantalla"], ["Algo que la persona debe saber mientras siga así", "Notice"], ["Confirmar que una acción terminó", "Toast"], ["Un error al guardar que se puede reintentar", "Notice error con la acción, o Toast si se reintenta solo"], ["Una lista vacía", "Empty state"], ["Contenido que tarda menos de un segundo", "Nada"], ["Contenido que tarda más", "Skeleton"]] },
	rules: ["Cada tono lleva icono y palabra, no solo color (14 Accessibility).", "Notice y toast ok, warning y error llevan el mismo símbolo que el badge de ese estado; info conserva el suyo.", "Un notice con acción que hace algo ahí mismo, como pedir un permiso, es un botón que se ve igual que el que lleva a otra página: ancho completo, texto a la izquierda y la flecha al final. Mientras espera se ve a la mitad, con el cursor de espera, y un toque no hace nada. Cuándo deja de mostrarse lo decide el producto.", "El texto de un mensaje dice qué pasó y qué hacer, en ese orden.", "El icono de inicio acompaña al título, así que se alinea con la primera línea: si el texto crece a dos o tres líneas, el icono se queda con el título. El chevron representa toda la pieza, así que va centrado. Es la misma regla que en filas y líneas."]
};
