import type { Docs } from './types';

/** The page of the board 06 Navigation: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import PubHead from 'telar/components/PubHead.svelte';",
	sections: [
		{
			id: "header",
			level: 2,
			title: "Header",
			blocks: [
				{ type: 'text', text: "Una pantalla que no es destino de la barra de pestañas abre con regresar y su título. El título grande es del contenido; la barra fija solo aparece al desplazar." },
				{ type: 'demo', id: "header", piece: "PageHead" },
			]
		},
		{
			id: "header-actions",
			level: 3,
			title: "Header actions",
			blocks: [
				{ type: 'text', text: "Las dos acciones de una página van en una sola pastilla a la derecha de su cabecera (<code>t-headpill</code>), sin línea en medio. Regla de hemisferios: a la izquierda, lo de más valor de la página, lo que más se repite o lo que crea; a la derecha, la alternativa: ⋮ con las opciones de la página, buscar o los ajustes de la página. Cada mitad es un botón de ícono sin fondo (<code>t-iconbtn t-iconbtn--plain</code>) y responde sola. El componente <code>HeadPill</code> la dibuja: recibe el nombre del grupo y sus acciones, y una acción con <code>href</code> es un enlace que funciona sin JavaScript. Una acción con <code>menu</code>, como el ⋮, abre sus opciones." },
				{ type: 'demo', id: "header-pill", piece: "PageHead", caption: "Leer código y ⋮; crear y buscar." },
				{ type: 'text', text: "Si no hay alternativa, la acción va sola, sin pastilla." },
				{ type: 'demo', id: "header-one", piece: "PageHead" },
				{ type: 'text', text: "En el teléfono, la ⋮ abre la hoja de acciones desde abajo, a la mano del pulgar; en una pantalla ancha, un menú bajo ella. Es el disparador de <code>ActionSheet</code>, con <code>triggerClass=\"t-iconbtn t-iconbtn--plain\"</code>." },
				{ type: 'demo', id: "header-open", piece: "PageHead", caption: "Toca ⋮." },
				{ type: 'text', text: "En un teléfono angosto, de 320 de ancho, un título largo se corta con «…» antes de que la pastilla se mueva o se encoja." },
				{ type: 'demo', id: "header-long", piece: "PageHead" },
				{ type: 'text', text: "Dónde van los ajustes se decide al diseñar la página, no según cuántas cosas haya: si la cosa puede ser varias, como proyectos o sucursales, sus ajustes van en cada una desde la primera. La cabecera es para lo de la página. Así nada cambia de lugar cuando llega la segunda." },
				{ type: 'rules', items: ["Nunca dos botones de ícono sueltos junto al título: pesan como dos acciones.", "Nunca la acción de más valor separada de ⋮: la alternativa se ve siempre menor."] },
			]
		},
		{
			id: "tab-bar",
			level: 2,
			title: "Tab bar",
			blocks: [
				{ type: 'text', text: "Nivel 2: se queda abajo mientras la lista pasa por debajo. De tres a cinco destinos, cada uno con icono y nombre. El indicador se desliza al cambiar." },
				{ type: 'demo', id: "tab-bar", piece: "TabBar", screen: 120 },
			]
		},
		{
			id: "link-selector",
			level: 2,
			title: "Link selector",
			blocks: [
				{ type: 'text', text: "Cambia entre páginas hermanas de una misma sección con un control segmentado de enlaces. El indicador marca la página que se ve y se desliza al elegir otra, aunque cada página tenga su propio selector. Si los textos no caben, se leen completos y el selector se desplaza de lado." },
				{ type: 'demo', id: "link-selector", piece: "LinkSelector" },
				{ type: 'rules', items: ["Úsalo para páginas hermanas; los destinos principales van en la tab bar.", "Tocar el enlace marcado sube al inicio; desde una página por debajo, regresa a la página del enlace.", "En una página que no es de ninguno de sus enlaces no hay indicador.", "Si sus enlaces son vistas de una misma página, usa <code>replace</code>: regresar sale de la página en lugar de recorrer las elecciones."] },
			]
		},
		{
			id: "summary-bar",
			level: 2,
			title: "Summary bar",
			blocks: [
				{ type: 'text', text: "Resume una selección en curso sobre una lista y lleva al siguiente paso. Flota en nivel 2, como la tab bar: cuenta y total a la izquierda, un solo botón primario a la derecha. Solo aparece cuando hay algo elegido." },
				{ type: 'demo', id: "summary-bar", piece: "PageHead" },
				{ type: 'text', text: "Con tab bar, la barra de resumen va 16 arriba de ella. Las dos flotan; dentro de una pantalla de pestaña (Tab screen) el marco reserva el espacio y el último elemento se detiene 24 arriba de la barra de resumen." },
				{ type: 'demo', id: "summary-bar-2", piece: "PageHead" },
				{ type: 'text', text: "Estados." },
				{ type: 'demo', id: "summary-bar-3", piece: "PageHead" },
				{ type: 'text', text: "Desktop: centrada, máximo 560 de ancho y 24 sobre el borde inferior." },
				{ type: 'demo', id: "summary-bar-4", piece: "PageHead" },
			]
		},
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
				{ type: 'text', text: "Una pantalla que también va en escritorio usa <code>AppShell</code>: se escribe una vez y, con menos de 1024, es este marco; desde 1024, la navegación lateral, el bloque principal y el panel de <code>DesktopShell</code>, sin la barra de pestañas. Lo elige el CSS por el ancho, así que el servidor ya manda el marco que toca: una pantalla ancha nunca muestra primero el de teléfono, y al cruzar 1024 cambia sin recargar." },
				{ type: 'rules', items: ["Toda pantalla de pestaña usa este marco; nunca una envoltura propia para la barra ni un espacio de abajo escrito a mano.", "Una pantalla que va en teléfono y en escritorio usa AppShell; nunca elige su marco con JavaScript ni escribe su contenido dos veces.", "Crear vive en la cabecera, en la mitad izquierda de la pastilla. La pantalla de pestaña no lleva botón flotante.", "Se desplaza la página: la cabecera se va con el contenido y las barras se quedan.", "Todo lo que flota fijo abajo sobre contenido que se desplaza lleva el desvanecido detrás: nunca pasa nítido bajo una barra."] },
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
			id: "by-breakpoint",
			level: 2,
			title: "By breakpoint",
			blocks: [
				{ type: 'text', text: "Sigue a 10 Layout." },
				{ type: 'table', head: ["Breakpoint", "Primary navigation", "Back and close"], rows: [["Mobile", "Tab bar abajo", "En el header, a la izquierda"], ["Tablet", "La misma tab bar flotante, centrada, con 480 de ancho máximo", "En el header"], ["Desktop", "Rail a la izquierda (detalle por diseñar) o top bar con enlaces", "En el header; un diálogo o hoja se cierra arriba a la derecha"]] },
			]
		},
	],
	rules: ["Cerrar y regresar viven en el nivel 1. Suben a nivel 2 cuando van sobre una imagen, con la cabecera que flota o, regresar solo, cuando sale de la pantalla al desplazar: vuelve como botón flotante arriba a la izquierda, con un fundido de 150 ms, para regresar desde cualquier punto.", "La cabecera flotante completa solo va en listas largas con filtros o búsqueda, donde volver a ellos importa. En las demás pantallas basta el regresar flotante: tres piezas flotando no ganan nada.", "Regresar es una flecha; cerrar es una equis. Regresar vuelve un paso; cerrar sale del flujo.", "En una cabecera o en la cabecera de una hoja, todos los botones de icono son del mismo tipo que cerrar y regresar. Plain queda para las filas, donde un relleno por fila sería ruido.", "El destino actual se marca con el tinte del acento y con aria-current, nunca solo con color.", "La tab bar no se usa para acciones: solo lleva a lugares.", "Tocar la pestaña actual regresa al inicio de su pantalla.", "Una pestaña puede llevar un conteo en acento, solo para lo que espera a la persona; pasado 9 dice 9+. Lleva <code>aria-label</code> con la frase completa (\"3 pendientes\").", "La tab bar flota opaca en nivel 2, sin desenfoque ni degradado. El contenido reserva abajo su altura más 16, para que lo último no quede tapado.", "Si la pantalla tiene acción flotante, va a la derecha y 16 arriba de la barra, nunca a su lado (01 Buttons, Floating action).", "El título de la pantalla se escribe una vez: grande en el contenido y, solo al desplazar, corto en la barra fija. Nunca los dos a la vez.", "Un título largo pasa a dos líneas y el header crece; no se corta (portada, Content fundamentals).", "La barra de resumen aparece solo cuando hay una selección. Vacía no se dibuja ni reserva espacio.", "A la izquierda, la cuenta (15/20, 500) y el total (13/18, muted, tabular). A la derecha, un botón primario de 48 con un verbo. Nada más: nunca nombres de elementos, así nada se corta.", "Es el único primario de la pantalla (portada, One main path). Mientras se ve, no hay acción flotante.", "Flota en nivel 2. El contenido reserva su altura más 16; con tab bar va 16 arriba de ella.", "Deshabilitada, conserva el resumen y su línea pequeña dice por qué no se puede seguir.", "Sustituye al botón de bloque para selecciones en curso sobre una lista. Las pantallas de detalle y las finales conservan el botón de bloque (01 Buttons)."]
};
