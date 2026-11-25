import type { Docs } from './types';

/** The page of the board 04c Disclosure: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import Disclosure from 'telar/components/Disclosure.svelte';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "disclosure",
			level: 2,
			title: "Disclosure",
			blocks: [
				{ type: 'text', text: "El título de la sección es el botón: título en voz, el conteo en muted y el chevron plain a la derecha. Teléfonos a tamaño real (360 × 760), con la barra de pestañas." },
			]
		},
		{
			id: "closed",
			level: 3,
			title: "Closed",
			blocks: [
				{ type: 'text', text: "Se ve lo que hay (el conteo) sin ocupar espacio." },
				{ type: 'demo', id: "closed", piece: "Disclosure", phone: { gap: 24 } },
			]
		},
		{
			id: "open",
			level: 3,
			title: "Open",
			blocks: [
				{ type: 'text', text: "El chevron gira; el contenido aparece debajo del título con sus piezas de siempre." },
				{ type: 'demo', id: "open", piece: "Disclosure", phone: { gap: 24, scrolled: -268 } },
			]
		},
	],
	rules: ["Es Section head (04 Lists) con un chevron: el título sigue fuera, en el margen, y no hay caja nueva. Lo de adentro usa sus piezas de siempre (filas, tarjetas, líneas en grupo).", "Solo para lo que se consulta poco: historial, detalles extra, lo terminado. Nunca pliega algo que pide una acción.", "El conteo siempre se ve, abierta o cerrada. Si no hay nada, la sección no aparece.", "Todo el título es el área de toque (alto 44). Usa aria-expanded; el chevron gira 180° en 200 ms (12 Motion).", "Empieza cerrada y recuerda su estado mientras la persona siga en la pantalla.", "Va al final de la pantalla o de su grupo de secciones, nunca entre dos secciones abiertas."]
};
