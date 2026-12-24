import type { Docs } from './types';

/** The page of the tab screen (`TabScreen` and the `t-screen` classes), a board the canvas draws inside 06 Navigation. */
export const docs: Docs = {
	import: "import TabScreen from 'telar/components/TabScreen.svelte';",
	sections: [
		{
			id: "tab-screen",
			level: 2,
			title: "Tab screen",
			blocks: [
				{ type: 'text', text: "El marco de cada pestaña (<code>TabScreen</code>, o las clases <code>t-screen</code>, <code>t-screen-body</code> y <code>t-tabbar-wrap</code>): la cabecera de pestaña arriba, el contenido en una columna de hasta 480, centrada, y la barra de pestañas fija a 24 del fondo, a 16 de los lados. En un iPhone con rayita de inicio, la barra baja hasta justo arriba de ella, sin sumar los 24; en Safari del iPhone queda unos 24 arriba de la barra de Safari. Crear vive en la cabecera, en la mitad izquierda de la pastilla (<code>t-headpill</code>): la pantalla de pestaña no lleva botón flotante. Una página que se abre desde una pestaña, como las secciones de un negocio, sigue siendo pantalla de pestaña: con <code>back</code> lleva la flecha atrás arriba, el título y sus acciones debajo, y la barra con su pestaña marcada; dentro del marco de escritorio (<code>DesktopShell</code> con <code>back</code>), la flecha va a la izquierda del título. La flecha es un enlace a la página de la que se abrió. Lo que pasa bajo la barra se difumina y se desvanece hacia el fondo de la página mientras se desplaza, así la barra nunca se confunde con el contenido." },
				{ type: 'demo', id: "tab-screen", piece: "TabBar", flush: true },
				{ type: 'text', text: "Con algo elegido aparece la barra de resumen, 16 arriba de las pestañas, y el desvanecido sube para cubrir las dos. Telar calcula el espacio de abajo por lo que está fijo: ningún producto lo escribe a mano." },
				{ type: 'demo', id: "tab-screen-summary", piece: "SummaryBar", flush: true },
				{ type: 'text', text: "Al final de una lista larga, el último elemento se detiene 24 arriba de la barra, el mismo aire que hay entre los filtros y la lista; con barra de resumen, 24 arriba de ella. Como ya no pasa nada por debajo, el desvanecido se apaga y el último elemento se ve completo y nítido. Una pantalla que no llena el alto no se desplaza ni lleva desvanecido." },
				{ type: 'demo', id: "tab-screen-end", piece: "TabBar", flush: true },
				{ type: 'text', text: "Sin pestañas es la misma pantalla sin la barra de abajo: el contenido llega hasta el final y, con algo elegido, se detiene arriba de la barra de resumen." },
				{ type: 'demo', id: "tab-screen-no-tabs", piece: "SummaryBar", flush: true },
				{ type: 'text', text: "Una pantalla que también va en escritorio usa <code>AppShell</code>: se escribe una vez y, con menos de 1024, es este marco; desde 1024, la navegación lateral, el bloque principal y el panel de <code>DesktopShell</code>, sin la barra de pestañas. Lo elige el CSS por el ancho, así que el servidor ya manda el marco que toca: una pantalla ancha nunca muestra primero el de teléfono, y al cruzar 1024 cambia sin recargar." },
				{ type: 'rules', items: ["Toda pantalla de pestaña usa este marco; nunca una envoltura propia para la barra ni un espacio de abajo escrito a mano.", "Una pantalla que va en teléfono y en escritorio usa AppShell; nunca elige su marco con JavaScript ni escribe su contenido dos veces.", "Crear vive en la cabecera, en la mitad izquierda de la pastilla. La pantalla de pestaña no lleva botón flotante.", "Se desplaza la página: la cabecera se va con el contenido y las barras se quedan.", "Todo lo que flota fijo abajo sobre contenido que se desplaza lleva el desvanecido detrás: nunca pasa nítido bajo una barra."] },
			]
		},
	]
};
