import type { Docs } from './types';

/** The page of the board 04d Locked row: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "locked-row",
			level: 2,
			title: "Locked row",
			blocks: [
				{ type: 'text', text: "Una fila con el candado en acento, lo que se obtiene y el plan en el título, una línea de detalle y el chevron. Lo bloqueado no se dibuja." },
				{ type: 'demo', id: "locked-row", piece: "LockedRow" },
			]
		},
		{
			id: "without-a-lock",
			level: 2,
			title: "Without a lock",
			blocks: [
				{ type: 'text', text: "La misma forma en una fila que navega, con su icono en el círculo de 40 (<code>t-icircle</code>)." },
				{ type: 'demo', id: "without-a-lock", piece: "LockedRow" },
			]
		},
	],
	rules: ["Es una fila (04 Lists) con el candado en un círculo de 40 en accent-tint, el título en la letra de interfaz y una línea de detalle. El chevron dice que abre algo.", "El título dice qué se obtiene y con qué plan (\"Solicitudes con Plus\"), en una línea. Sin precio y sin \"Mejora\" o \"Pásate\": el beneficio, no la venta.", "Lo bloqueado no se dibuja apagado: no hay controles que no responden. Debajo va el estado vacío de la pantalla.", "Una sola por pantalla, arriba de donde estaría lo bloqueado. En ajustes, debajo del grupo del plan.", "El candado en acento es el único color de la pantalla (Measured brocade).", "Tocarla abre la hoja del plan; nunca lleva fuera de la app sin avisar.", "Solo la ve quien puede cambiar el plan. Las demás personas ven el estado vacío, sin fila.", "La misma forma sirve a una fila que navega sin candado: el círculo de 40 con el tinte del acento (t-icircle) como icono al inicio, para una entrada bajo la identidad de una página (Tu tarjeta). El icono dice qué abre."]
};
