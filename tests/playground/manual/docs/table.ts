import type { Docs } from './types';

/** The page of Table: what is compared, sorted and chosen in columns, and in lines on a phone. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Table"],
			blocks: [
				{ type: 'text', text: "Las mismas columnas para muchas cosas. Se ordena desde sus encabezados y, en un lugar angosto, cada fila se acomoda en renglones." },
				{ type: 'try', id: "try-table", piece: "Table" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "La tabla en una pantalla, con lo que va a su lado." }]
		},
		{
			id: "a-day-of-sales",
			level: 3,
			title: "A group with its total",
			blocks: [
				{ type: 'text', text: "Lo que pasó en un día va en una sola superficie, con <code>kind=\"group\"</code>, y termina en su suma." },
				{ type: 'demo', id: "a-day-of-sales", piece: "Table", flush: true },
			]
		},
		{
			id: "beside-its-detail",
			level: 3,
			title: "Beside its detail",
			blocks: [
				{ type: 'text', text: "En una computadora, la fila abre un <code>SidePanel</code> con <code>onopen</code>, y <code>current</code> dice cuál está abierta. Al quedar angosta a su lado, la tabla pasa a renglones." },
				{ type: 'demo', id: "beside-its-detail", piece: "Table", flush: true },
			]
		},
		{
			id: "in-its-place",
			level: 3,
			title: "In a place of its own height",
			blocks: [
				{ type: 'text', text: "Si la tabla es toda la pantalla, con <code>fill</code> solo se desplaza la lista: el título, las acciones y los encabezados se quedan quietos. El lugar que la lleva necesita un alto." },
				{ type: 'demo', id: "in-its-place", piece: "Table", flush: true },
			]
		},
		{
			id: "filters-and-actions",
			level: 3,
			title: "Filters and row actions",
			blocks: [
				{ type: 'text', text: "Los mismos <code>filters</code> van en <code>Toolbar</code> y en la tabla, y ella deja solo las filas que cumplen. <code>rowActions</code> pone al final de cada fila lo que se hace sin abrirla." },
				{ type: 'demo', id: "filters-and-actions", piece: "Table", flush: true },
			]
		},
		{
			id: "on-a-phone",
			level: 3,
			title: "On a phone",
			blocks: [
				{ type: 'text', text: "Desplaza la lista: el título de la tabla toma el lugar de <code>AppBar</code> y lo regresa al volver. Los símbolos de la derecha filtran, ordenan y traen las casillas, y el ⋮ de una fila tiene lo que se hace con ella." },
				{ type: 'demo', id: "on-a-phone", piece: "Table", flush: true },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Responde la fila que abre algo. En un grupo, el anillo va por dentro." },
				{ type: 'state-table', id: "try-table", piece: "Table" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Comparar muchas cosas por los mismos datos", "Table"], ["Ver registros de una misma cosa con su suma", "Table con kind=\"group\""], ["Abrir una de varias cosas, sin compararlas", "List"], ["Cantidades y precios que suman un total, para ajustar", "LineItem"], ["Unas cuantas cifras sueltas", "Figures"]] },
	rules: [
		"<b>La primera columna es el nombre.</b> En un teléfono va arriba, y los demás textos van debajo.",
		"<b>Los números a la derecha.</b> Con <code>type: 'number'</code> quedan uno bajo otro y se comparan. En un teléfono solo el último queda a la vista en su lugar.",
		"<b>Una fila por renglón, sin rejilla.</b> Las cosas sueltas llevan su propia superficie; un grupo comparte una.",
		"<b>Arriba, el lugar es suyo.</b> En un teléfono <code>AppBar</code> le deja su lugar: nunca hay dos barras.",
		"<b>Una sola cosa se desplaza.</b> <code>fill</code> es para una tabla que es toda la pantalla. Con más contenido debajo, la tabla va con la página.",
		"<b>En la fila, lo más usado.</b> Dos o tres acciones a la vista; lo demás va en su detalle. La que no aplica se apaga, no se quita.",
		"<b>Vacía dice por qué.</b> En <code>empty</code> va la razón y qué hacer, no solo «Sin datos»."
	]
};
