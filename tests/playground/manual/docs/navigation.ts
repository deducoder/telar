import type { Docs } from './types';

/** The page of the board 06 Navigation: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["TabBar"],
			blocks: [
				{ type: 'text', text: "Nivel 2: se queda abajo mientras la lista pasa por debajo. De tres a cinco destinos, cada uno con icono y nombre. El indicador se desliza al cambiar." },
				{ type: 'try', id: "try-tab-bar", piece: "TabBar" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "La barra de pestañas en su pantalla, junto a otras piezas." }]
		},
		{
			id: "with-a-count",
			level: 3,
			title: "With a count",
			blocks: [
				{ type: 'text', text: "Una pestaña dice cuánto espera a la persona." },
				{ type: 'demo', id: "tab-bar", piece: "TabBar", screen: 120 },
			]
		},
		{
			id: "with-a-head",
			level: 3,
			title: "With a head and a list",
			blocks: [
				{ type: 'text', text: "Un lugar principal: la cabecera dice dónde estás y la barra, a dónde más puedes ir." },
				{ type: 'demo', id: "with-a-head", piece: "TabBar", screen: 420 },
			]
		},
		{
			id: "with-a-summary",
			level: 3,
			title: "With a summary",
			blocks: [
				{ type: 'text', text: "Con algo elegido, la barra de resumen va encima de la de pestañas." },
				{ type: 'demo', id: "with-a-summary", piece: "TabBar", screen: 320 },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Sus lugares en reposo, señalados, presionados y con foco; el actual se distingue en todos." },
				{ type: 'state-table', id: "try-tab-bar", piece: "TabBar" }
			]
		},
		{
			id: "link-selector",
			level: 2,
			title: "Link selector",
			components: ["LinkSelector"],
			blocks: [
				{ type: 'text', text: "Cambia entre páginas hermanas de una misma sección con un control segmentado de enlaces. El indicador marca la página que se ve y se desliza al elegir otra, aunque cada página tenga su propio selector. Si los textos no caben, se leen completos y el selector se desplaza de lado." },
				{ type: 'try', id: "try-link-selector", piece: "LinkSelector" },
				{ type: 'rules', items: [
					"<b>Solo entre páginas hermanas.</b> Úsalo para páginas hermanas; los destinos principales van en la tab bar.",
					"<b>Tocar el marcado también sirve.</b> Tocar el enlace marcado sube al inicio; desde una página por debajo, regresa a la página del enlace.",
					"<b>Fuera de ellos, nada marcado.</b> En una página que no es de ninguno de sus enlaces no hay indicador.",
					"<b>Vistas que no llenan el historial.</b> Si sus enlaces son vistas de una misma página, usa <code>replace</code>: regresar sale de la página en lugar de recorrer las elecciones."
				] },
			]
		},
		{
			id: "summary-bar",
			level: 2,
			title: "Summary bar",
			components: ["SummaryBar"],
			blocks: [
				{ type: 'text', text: "Resume una selección en curso sobre una lista y lleva al siguiente paso. Flota en nivel 2, como la tab bar: cuenta y total a la izquierda, un solo botón primario a la derecha. Solo aparece cuando hay algo elegido." },
				{ type: 'try', id: "try-summary-bar", piece: "SummaryBar" },
				{ type: 'states', id: "summary-bar-states", piece: "SummaryBar", states: [
					{ id: "summary-bar", name: "Normal", text: "Cuenta arriba, total abajo en cifras tabulares; un verbo a la derecha." },
					{ id: "summary-bar-disabled", name: "Apagada", text: "El resumen se queda; la línea pequeña dice por qué no se puede seguir." },
					{ id: "summary-bar-large-figures", name: "Cifras grandes", text: "Solo número y unidad, nunca nombres: así cabe sin cortarse y el botón no se encoge." },
					{ id: "summary-bar-desktop", name: "En computadora", text: "Centrada, sobre el borde inferior." },
				] },
				{ type: 'table', head: ["En computadora", "Cuánto"], rows: [["Ancho", "Hasta 560"], ["Al borde inferior", "24"]] },
				{ type: 'text', text: "Con tab bar, la barra de resumen va 16 arriba de ella y las dos flotan." },
				{ type: 'rules', items: [
					"<b>No tapan lo último.</b> Dentro de una pantalla de pestaña (Tab screen) el marco reserva el espacio y el último elemento se detiene 24 arriba de la barra de resumen."
				] },
			]
		},
		{
			id: "header",
			level: 2,
			title: "Header",
			blocks: [
				{ type: 'text', text: "La parte de arriba de una pantalla es <code>AppBar</code>. Estas dos son para otros lugares: la que flota sobre una imagen o una lista larga, y la barra de una computadora con el nombre del producto y sus destinos." },
				{ type: 'demo', id: "header", piece: "PageHead", flush: true },
			]
		},
		{
			id: "by-breakpoint",
			level: 2,
			title: "By breakpoint",
			blocks: [
				{ type: 'text', text: "Sigue las medidas de Layout." },
				{ type: 'table', head: ["Breakpoint", "Primary navigation", "Back and close"], rows: [["Mobile", "Tab bar abajo", "En el header, a la izquierda"], ["Tablet", "La misma tab bar flotante, centrada, con 480 de ancho máximo", "En el header"], ["Desktop", "Rail a la izquierda (detalle por diseñar) o top bar con enlaces", "En el header; un diálogo o hoja se cierra arriba a la derecha"]] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Ir a los lugares principales del producto", "TabBar"], ["Cambiar entre páginas hermanas de una sección", "LinkSelector"], ["Cambiar el contenido dentro de la misma página", "Tabs"], ["Seguir al siguiente paso con lo elegido en una lista", "SummaryBar"], ["La parte de arriba de una pantalla", "AppBar"]] },
	rules: [
		"<b>Regresar, siempre a la mano.</b> Cerrar y regresar viven en el nivel 1. Suben a nivel 2 cuando van sobre una imagen, con la cabecera que flota o, regresar solo, cuando sale de la pantalla al desplazar: vuelve como botón flotante arriba a la izquierda, con un fundido de 150 ms, para regresar desde cualquier punto.",
		"<b>Completa, solo si hace falta.</b> La cabecera flotante completa solo va en listas largas con filtros o búsqueda, donde volver a ellos importa. En las demás pantallas basta el regresar flotante: tres piezas flotando no ganan nada.",
		"<b>Flecha y equis son distintas.</b> Regresar es una flecha; cerrar es una equis. Regresar vuelve un paso; cerrar sale del flujo.",
		"<b>Los botones, de un mismo tipo.</b> En una cabecera o en la cabecera de una hoja, todos los botones de icono son del mismo tipo que cerrar y regresar. Plain queda para las filas, donde un relleno por fila sería ruido.",
		"<b>El destino actual se nota.</b> El destino actual se marca con el tinte del acento y con aria-current, nunca solo con color.",
		"<b>Lugares, no acciones.</b> La tab bar no se usa para acciones: solo lleva a lugares.",
		"<b>La pestaña actual también responde.</b> Tocar la pestaña actual regresa al inicio de su pantalla.",
		"<b>Conteo de lo que te espera.</b> Una pestaña puede llevar un conteo en acento, solo para lo que espera a la persona; pasado 9 dice 9+. Lleva <code>aria-label</code> con la frase completa (\"3 pendientes\").",
		"<b>Opaca y con su espacio.</b> La tab bar flota opaca en nivel 2, sin desenfoque ni degradado. El contenido reserva abajo su altura más 24, para que lo último no quede tapado.",
		"<b>Un título a la vez.</b> El título de la pantalla se escribe una vez: grande en el contenido y, solo al desplazar, corto en la barra fija. Nunca los dos a la vez.",
		"<b>El título se lee completo.</b> Un título largo pasa a dos líneas y el header crece; no se corta (portada, Content fundamentals).",
		"<b>Sin selección, no hay barra.</b> La barra de resumen aparece solo cuando hay una selección. Vacía no se dibuja ni reserva espacio.",
		"<b>Cuenta, total y un verbo.</b> A la izquierda, la cuenta (15/22, 500) y el total (13/18, muted, tabular). A la derecha, un botón primario de 48 con un verbo. Nada más: nunca nombres de elementos, así nada se corta.",
		"<b>Un solo primario.</b> Es el único primario de la pantalla (portada, One main path).",
		"<b>El resumen aparta su lugar.</b> Flota en nivel 2. El contenido reserva su altura más 24; con tab bar va 16 arriba de ella.",
		"<b>Apagada, explica por qué.</b> Apagada, conserva el resumen y su línea pequeña dice por qué no se puede seguir.",
		"<b>En lugar del botón de bloque.</b> Sustituye al botón de bloque para selecciones en curso sobre una lista. Las pantallas de detalle y las finales conservan el botón de bloque."
	]
};
