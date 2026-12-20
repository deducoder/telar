import type { Docs } from './types';

/** The page of the board 07 Feedback: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import 'telar/styles/telar.css';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "badge",
			level: 2,
			title: "Badge",
			blocks: [
				{ type: 'text', text: "Un estado corto pegado a algo. Con texto, el badge de un estado lleva el símbolo de ese estado, en contorno, y su tono: la señal no depende solo del color. Neutral, acento y borrador van sin icono. Notice y toast ok, warning y error llevan el mismo símbolo que el badge de ese estado; info conserva el suyo." },
				{ type: 'demo', id: "badge", piece: "Badge" },
			]
		},
		{
			id: "badge-statuses",
			level: 3,
			title: "Badge statuses",
			blocks: [
				{ type: 'text', text: "Ocho estados, cada uno con su símbolo, su tono y su nombre. La forma dice el estado y el color lo refuerza, nunca al revés. Hecho, programado, falló, requiere atención y desactivado son Material Symbols; en curso, en espera y en pausa se dibujan con el mismo trazo, porque Material no tiene una forma equivalente clara. A la izquierda, el badge compacto; luego, el badge con texto." },
				{ type: 'demo', id: "badge-statuses", piece: "Badge" },
			]
		},
		{
			id: "badge-in-a-list",
			level: 3,
			title: "Badge in a list",
			blocks: [
				{ type: 'text', text: "En una lista de filas que abren su detalle, cada fila lleva solo el símbolo del estado, en su tono y sin relleno, al borde derecho antes del chevron. Su nombre llega al lector de pantalla; con cursor, aparece al pasar sobre el símbolo, y en el teléfono no hay nada que revelar: presionar la fila solo abre su detalle, donde el estado ya trae su nombre. Una forma por lista: todas sus filas llevan el símbolo solo." },
				{ type: 'demo', id: "badge-in-a-list", piece: "Badge" },
			]
		},
		{
			id: "badge-in-a-detail",
			level: 3,
			title: "Badge in a detail",
			blocks: [
				{ type: 'text', text: "En la vista detallada, bajo el título, va el símbolo con el nombre del estado, en su tono y sin relleno (<code>plain</code>, <code>t-badge--plain</code>): el mismo símbolo y el mismo tono que en su fila. Es donde la persona aprende el nombre de cada símbolo." },
				{ type: 'demo', id: "badge-in-a-detail", piece: "Badge" },
			]
		},
		{
			id: "badge-in-a-card",
			level: 3,
			title: "Badge in a card",
			blocks: [
				{ type: 'text', text: "Una tarjeta se trabaja ahí mismo y no abre otra vista, así que lleva el símbolo con su nombre en la línea de detalle de su cabecera, sin relleno, antes de la hora. El título usa todo el ancho de la tarjeta y el final de la cabecera queda para el menú. Una fila que no abre nada hace lo mismo en su línea de detalle." },
				{ type: 'demo', id: "badge-in-a-card", piece: "Badge" },
			]
		},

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
			id: "toast",
			level: 2,
			title: "Toast",
			blocks: [
				{ type: 'text', text: "Nivel 4: flota sobre todo, también sobre una hoja abierta. Dice que algo pasó y se va solo en cuatro segundos." },
				{ type: 'demo', id: "toast", piece: "Badge" },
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
		{
			id: "code-display",
			level: 2,
			title: "Code display",
			blocks: [
				{ type: 'text', text: "Un código corto que la persona muestra, dicta, copia o deja escanear para identificar algo. Se ve igual en cualquier etapa: lo que cambia es el título de arriba, no la pieza. El QR es ilustrativo." },
				{ type: 'demo', id: "code-display", piece: "Badge" },
				{ type: 'rules', items: ["Una sola forma en todas las etapas: QR arriba y código debajo, con el mismo tamaño. La persona encuentra su código siempre en el mismo lugar.", "El QR va en una teja clara de 200 con radio 16 y 16 de zona quieta, oscuro sobre claro en los dos modos: un lector no lee un QR invertido. Es la única excepción a la paridad. En claro, la teja lleva un borde de line.", "El código va en mono, 500, 32, con 0.2em entre letras, y a su lado el botón de copiar en plain. Debajo, una línea en muted que dice para qué sirve.", "Códigos de 4 a 6 caracteres, en mayúsculas y sin caracteres que se confunden al dictarlos (0 y O, 1 e I).", "El código siempre está en texto, no solo en el QR, y se anuncia letra por letra. Copiar confirma con un toast.", "Compact para filas y tarjetas: QR de 64 y código en 24, con copiar. No es para escanear de lejos: lleva a la pantalla completa."] },
			]
		},
	],
	which: { head: ["Situation", "Use"], rows: [["El estado de un elemento: solo el símbolo en una lista, con su nombre donde se lee", "Badge"], ["Un código que se muestra, dicta o escanea", "Code display; compact en una fila o tarjeta"], ["En qué paso va un proceso que avanza solo", "Steps; compact dentro de un notice fuera de su pantalla"], ["Algo que la persona debe saber mientras siga así", "Notice"], ["Confirmar que una acción terminó", "Toast"], ["Un error al guardar que se puede reintentar", "Notice error con la acción, o Toast si se reintenta solo"], ["Una lista vacía", "Empty state"], ["Contenido que tarda menos de un segundo", "Nada"], ["Contenido que tarda más", "Skeleton"]] },
	rules: ["Cada tono lleva icono y palabra, no solo color (14 Accessibility).", "El principio es fila o tarjeta: en una lista de filas que abren su detalle, solo el símbolo, al borde derecho; donde el elemento se lee (la vista detallada, una tarjeta que se trabaja ahí mismo, una fila que no abre nada), el símbolo con su nombre, sin relleno.", "Una forma por lista: todas sus filas llevan el símbolo solo, nunca mezcladas con texto.", "El badge con relleno es solo para lo suelto, como un estado de acento; en una fila, una vista detallada o una tarjeta no lleva relleno.", "El símbolo solo es el mismo badge sin palabra: lleva role=\"img\" y su nombre en aria-label. Con cursor, el nombre aparece al pasar sobre el símbolo; en el teléfono no se revela nada, y presionar la fila solo abre su detalle.", "En una fila que abre su detalle, el símbolo va al final, alineado a la derecha antes del chevron o del menú, sin importar el largo del nombre; a 320 el nombre pasa a otra línea y el símbolo sigue entero. En una tarjeta, el símbolo con su nombre va en la línea de detalle de su cabecera.", "Notice y toast ok, warning y error llevan el mismo símbolo que el badge de ese estado; info conserva el suyo.", "Un notice con acción que hace algo ahí mismo, como pedir un permiso, es un botón que se ve igual que el que lleva a otra página: ancho completo, texto a la izquierda y la flecha al final. Mientras espera se ve a la mitad, con el cursor de espera, y un toque no hace nada. Cuándo deja de mostrarse lo decide el producto.", "El texto de un mensaje dice qué pasó y qué hacer, en ese orden.", "Un toast nunca lleva lo único que la persona necesita leer: si es importante, es un notice.", "Un solo toast a la vez; el nuevo reemplaza al anterior.", "Un toast no lleva acción y dura 4 s siempre. Va arriba al centro y mide lo que su texto; en desktop, 432 de ancho como máximo.", "El icono de inicio acompaña al título, así que se alinea con la primera línea: si el texto crece a dos o tres líneas, el icono se queda con el título. El chevron representa toda la pieza, así que va centrado. Es la misma regla que en filas y líneas."]
};
