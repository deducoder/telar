import type { Docs } from './types';

/** The page of the board 04c Disclosure: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "disclosure",
			level: 2,
			title: "Disclosure",
			components: ["Disclosure"],
			blocks: [
				{ type: 'text', text: "El título de la sección es el botón: título en sans 500, el conteo en muted y el chevron plain a la derecha. Teléfonos a tamaño real (360 × 760), con la barra de pestañas." },
			]
		},
		{
			id: "closed",
			level: 3,
			title: "Closed",
			blocks: [
				{ type: 'text', text: "Se ve lo que hay (el conteo) sin ocupar espacio." },
				{ type: 'demo', id: "closed", piece: "Disclosure" },
			]
		},
		{
			id: "open",
			level: 3,
			title: "Open",
			blocks: [
				{ type: 'text', text: "El chevron gira; el contenido aparece debajo del título con sus piezas de siempre." },
				{ type: 'demo', id: "open", piece: "Disclosure" },
			]
		},
	],
	rules: [
		"<b>Un título con chevron.</b> Es Section head (04 Lists) con un chevron: el título sigue fuera, en el margen, y no hay caja nueva. Lo de adentro usa sus piezas de siempre (filas, tarjetas, líneas en grupo).",
		"<b>Solo para lo que se consulta poco.</b> Historial, detalles extra, lo terminado. Nunca pliega algo que pide una acción.",
		"<b>El conteo siempre se ve.</b> Abierta o cerrada. Si no hay nada, la sección no aparece.",
		"<b>Se toca el título completo.</b> Todo el título es el área de toque (alto 44). Usa aria-expanded; el chevron gira 180° en 200 ms (12 Motion).",
		"<b>Empieza cerrada.</b> Recuerda su estado mientras la persona siga en la pantalla.",
		"<b>Al final, sin interrumpir.</b> Va al final de la pantalla o de su grupo de secciones, nunca entre dos secciones abiertas."
	]
};
