import type { Docs } from './types';

/** The page of the tab screen (`TabScreen` and the `t-screen` classes), a board the canvas draws inside 06 Navigation. */
export const docs: Docs = {
	sections: [
		{
			id: "tab-screen",
			level: 2,
			title: "Tab screen",
			components: ["TabScreen"],
			blocks: [
				{ type: 'text', text: "El marco de cada pestaña (<code>TabScreen</code>, o las clases <code>t-screen</code>, <code>t-screen-body</code> y <code>t-tabbar-wrap</code>): la cabecera de pestaña arriba, el contenido en una columna y la barra de pestañas fija abajo." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Columna del contenido", "Hasta 480, centrada"], ["Barra de pestañas", "A 24 del fondo y a 16 de los lados"], ["En un iPhone con rayita de inicio", "La barra baja hasta justo arriba de ella, sin sumar los 24"], ["En Safari del iPhone", "Unos 24 arriba de la barra de Safari"]] },
				{ type: 'rules', items: [
					"<b>Lo que abre sigue en su pestaña.</b> Una página que se abre desde una pestaña, como las secciones de un negocio, sigue siendo pantalla de pestaña: con <code>back</code> lleva la flecha atrás arriba, el título y sus acciones debajo, y la barra con su pestaña marcada.",
					"<b>En escritorio, junto al título.</b> Dentro del marco de escritorio (<code>DesktopShell</code> con <code>back</code>), la flecha va a la izquierda del título.",
					"<b>La flecha es un enlace.</b> Lleva a la página de la que se abrió.",
					"<b>La barra no se confunde.</b> Lo que pasa bajo la barra se difumina y se desvanece hacia el fondo de la página mientras se desplaza, así la barra nunca se confunde con el contenido."
				] },
				{ type: 'demo', id: "tab-screen", piece: "TabBar", flush: true },
				{ type: 'text', text: "Con algo elegido aparece la barra de resumen, 16 arriba de las pestañas, y el desvanecido sube para cubrir las dos." },
				{ type: 'rules', items: [
					"<b>El espacio lo pone Telar.</b> Telar calcula el espacio de abajo por lo que está fijo: ningún producto lo escribe a mano."
				] },
				{ type: 'demo', id: "tab-screen-summary", piece: "SummaryBar", flush: true },
				{ type: 'text', text: "Al final de una lista larga, el último elemento se ve completo y nítido." },
				{ type: 'table', head: ["Dónde se detiene", "Cuánto"], rows: [["Arriba de la barra", "24, el mismo aire que hay entre los filtros y la lista"], ["Con barra de resumen", "24 arriba de ella"]] },
				{ type: 'rules', items: [
					"<b>Al final no hay desvanecido.</b> Como ya no pasa nada por debajo, el desvanecido se apaga.",
					"<b>Si todo cabe, nada se mueve.</b> Una pantalla que no llena el alto no se desplaza ni lleva desvanecido."
				] },
				{ type: 'demo', id: "tab-screen-end", piece: "TabBar", flush: true },
				{ type: 'text', text: "Sin pestañas es la misma pantalla sin la barra de abajo: el contenido llega hasta el final y, con algo elegido, se detiene arriba de la barra de resumen." },
				{ type: 'demo', id: "tab-screen-no-tabs", piece: "SummaryBar", flush: true },
				{ type: 'text', text: "Una pantalla que también va en escritorio usa <code>AppShell</code>: se escribe una vez y su marco cambia con el ancho." },
				{ type: 'table', head: ["Ancho", "Marco"], rows: [["Menos de 1024", "Este"], ["Desde 1024", "La navegación lateral, el bloque principal y el panel de <code>DesktopShell</code>, sin la barra de pestañas"]] },
				{ type: 'rules', items: [
					"<b>Llega con su marco.</b> Lo elige el CSS por el ancho, así que el servidor ya manda el marco que toca: una pantalla ancha nunca muestra primero el de teléfono, y al cruzar 1024 cambia sin recargar."
				] },
				{ type: 'rules', items: [
					"<b>Un marco para todas.</b> Toda pantalla de pestaña usa este marco; nunca una envoltura propia para la barra ni un espacio de abajo escrito a mano.",
					"<b>Una pantalla, escrita una vez.</b> Una pantalla que va en teléfono y en escritorio usa AppShell; nunca elige su marco con JavaScript ni escribe su contenido dos veces.",
					"<b>Crear vive en la cabecera.</b> En la mitad izquierda de la pastilla (<code>t-headpill</code>): la pantalla de pestaña no lleva botón flotante.",
					"<b>Se desplaza la página.</b> La cabecera se va con el contenido y las barras se quedan.",
					"<b>Nada pasa nítido debajo.</b> Todo lo que flota fijo abajo sobre contenido que se desplaza lleva el desvanecido detrás: nunca pasa nítido bajo una barra."
				] },
			]
		},
	]
};
