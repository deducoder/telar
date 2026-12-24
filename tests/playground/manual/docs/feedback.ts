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
				{ type: 'text', text: "El esqueleto respeta la forma de lo que viene. Lo que avanza hacia un final, como subir unas fotos, va con <code>Progress</code>, que tiene su página." },
				{ type: 'demo', id: "loading-and-progress", piece: "Badge" },
			]
		},
	],
	which: { head: ["Situation", "Use"], rows: [["El estado de un elemento: solo el símbolo en una lista, con su nombre donde se lee", "Badge"], ["Un código que se muestra, dicta o escanea", "Code display; compact en una fila o tarjeta"], ["En qué paso va un proceso que avanza solo", "Steps; en compact fuera de la pantalla del proceso"], ["Cuánto falta para que algo termine", "Progress"], ["Algo que la persona debe saber mientras siga así", "Notice"], ["Confirmar que una acción terminó", "Toast"], ["Un error al guardar que se puede reintentar", "Notice danger con la acción, o Toast si se reintenta solo"], ["Una lista vacía", "Empty state"], ["Contenido que tarda menos de un segundo", "Nada"], ["Contenido que tarda más", "Skeleton"]] },
	rules: ["Cada tono lleva icono y palabra, no solo color (14 Accessibility).", "Notice y toast success, warning y danger llevan el mismo símbolo que el badge de hecho, requiere atención y falló; info conserva el suyo.", "Un notice con acción que hace algo ahí mismo, como pedir un permiso, es un botón que se ve igual que el que lleva a otra página: ancho completo, texto a la izquierda y la flecha al final. Mientras espera se ve a la mitad, con el cursor de espera, y un toque no hace nada. Cuándo deja de mostrarse lo decide el producto.", "El texto de un mensaje dice qué pasó y qué hacer, en ese orden.", "El icono de inicio acompaña al título, así que se alinea con la primera línea: si el texto crece a dos o tres líneas, el icono se queda con el título. El chevron representa toda la pieza, así que va centrado. Es la misma regla que en filas y líneas."]
};
