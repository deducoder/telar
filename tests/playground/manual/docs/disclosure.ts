import type { Docs } from './types';

/** The page of Disclosure: a section that is kept folded because it is seldom looked at, and opens in its place. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Disclosure"],
			blocks: [
				{ type: 'text', text: "El título de la sección es el botón: título en sans 500, el conteo en muted y el chevron plain a la derecha." },
				{ type: 'try', id: "try-disclosure", piece: "Disclosure" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que guarda en una pantalla, con otras piezas." }]
		},
		{
			id: "at-the-end-of-a-screen",
			level: 3,
			title: "At the end of a screen",
			blocks: [
				{ type: 'text', text: "Lo pendiente queda a la vista y lo terminado, plegado al final." },
				{ type: 'demo', id: "at-the-end-of-a-screen", piece: "Disclosure" },
			]
		},
		{
			id: "several-together",
			level: 3,
			title: "Several together",
			blocks: [
				{ type: 'text', text: "Cada una se abre sola, sin cerrar las demás, y lo que sigue se desliza para darle lugar." },
				{ type: 'demo', id: "several-together", piece: "Disclosure" },
			]
		},
		{
			id: "says-what-was-chosen",
			level: 3,
			title: "Says what was chosen",
			blocks: [
				{ type: 'text', text: "Con <code>summary</code>, el título dice en palabras lo elegido en lugar del conteo. Ábrela, quita un día y ciérrala: se sigue leyendo." },
				{ type: 'demo', id: "says-what-was-chosen", piece: "Disclosure" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Cerrada, se ve lo que hay (el conteo) sin ocupar espacio. Abierta, el chevron gira y el contenido aparece debajo del título con sus piezas de siempre." },
				{ type: 'state-table', id: "try-disclosure", piece: "Disclosure" }
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Guardar plegado lo que se consulta poco", "Disclosure"], ["Filas que siempre se ven", "List"], ["Algo por atender, con sus acciones", "Card"], ["Cambiar el contenido dentro de la misma página", "Tabs"]] },
	rules: [
		"<b>Un título con chevron.</b> Es Section head con un chevron: el título sigue fuera, en el margen, y no hay caja nueva. Lo de adentro usa sus piezas de siempre (filas, tarjetas, líneas en grupo).",
		"<b>Solo para lo que se consulta poco.</b> Historial, detalles extra, lo terminado. Nunca pliega algo que pide una acción.",
		"<b>El conteo siempre se ve.</b> Abierta o cerrada. Si no hay nada, la sección no aparece.",
		"<b>Se toca el título completo.</b> Todo el título es el área de toque (alto 44). Usa aria-expanded; el chevron gira 180° en 200 ms.",
		"<b>Empieza cerrada.</b> Recuerda su estado mientras la persona siga en la pantalla.",
		"<b>Al final, sin interrumpir.</b> Va al final de la pantalla o de su grupo de secciones, nunca entre dos secciones abiertas."
	]
};
