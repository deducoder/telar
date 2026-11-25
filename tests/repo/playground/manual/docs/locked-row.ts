import type { Docs } from './types';

/** The page of the board 04d Locked row: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import 'telar/styles/telar.css';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "locked-row",
			level: 2,
			title: "Locked row",
			blocks: [
				{ type: 'text', text: "Una fila con el candado en acento, lo que se obtiene y el plan en el título, una línea de detalle y el chevron. Lo bloqueado no se dibuja. Teléfonos a tamaño real (360 × 760), con la barra de pestañas." },
			]
		},
		{
			id: "locked-screen",
			level: 3,
			title: "Locked screen",
			blocks: [
				{ type: 'text', text: "La pestaña existe; arriba, la fila; abajo, el estado vacío de la pantalla." },
				{ type: 'demo', id: "locked-screen", piece: "LockedRow", phone: { gap: 24 } },
			]
		},
		{
			id: "in-settings",
			level: 3,
			title: "In settings",
			blocks: [
				{ type: 'text', text: "La misma fila, debajo del grupo del plan, como la acción de esa sección." },
				{ type: 'demo', id: "in-settings", piece: "LockedRow", phone: { gap: 24 } },
			]
		},
	],
	rules: ["Es una fila (04 Lists) con el candado en un círculo de 40 en accent-tint, el título en la letra de interfaz y una línea de detalle. El chevron dice que abre algo.", "El título dice qué se obtiene y con qué plan (\"Solicitudes con Plus\"), en una línea. Sin precio y sin \"Mejora\" o \"Pásate\": el beneficio, no la venta.", "Lo bloqueado no se dibuja apagado: no hay controles que no responden. Debajo va el estado vacío de la pantalla.", "Una sola por pantalla, arriba de donde estaría lo bloqueado. En ajustes, debajo del grupo del plan.", "El candado en acento es el único color de la pantalla (Measured brocade).", "Tocarla abre la hoja del plan; nunca lleva fuera de la app sin avisar.", "Solo la ve quien puede cambiar el plan. Las demás personas ven el estado vacío, sin fila.", "La misma forma sirve a una fila que navega sin candado: el círculo de 40 con el tinte del acento (t-icircle) como icono al inicio, para una entrada bajo la identidad de una página (Tu tarjeta). El icono dice qué abre."]
};
