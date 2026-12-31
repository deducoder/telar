import type { Docs } from './types';

/** The page of the locked row: a row that says what another plan gives and leads to it. It is only classes. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			blocks: [
				{ type: 'text', text: "Una fila con el candado en acento, lo que se obtiene y el plan en el título, una línea de detalle y el chevron. Lo bloqueado no se dibuja. No tiene componente: son las clases <code>t-row t-row--locked</code>." },
				{ type: 'try', id: "try-locked-row", piece: "LockedRow" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde va, junto a otras piezas." }]
		},
		{
			id: "over-an-empty-screen",
			level: 3,
			title: "Over an empty screen",
			blocks: [
				{ type: 'text', text: "Va arriba de donde estaría lo bloqueado, y debajo queda el estado vacío de la pantalla." },
				{ type: 'demo', id: "over-an-empty-screen", piece: "LockedRow" },
			]
		},
		{
			id: "under-the-plan",
			level: 3,
			title: "Under the plan",
			blocks: [
				{ type: 'text', text: "En los ajustes, debajo del grupo que dice el plan y cuánto queda." },
				{ type: 'demo', id: "under-the-plan", piece: "LockedRow" },
			]
		},
		{
			id: "without-a-lock",
			level: 3,
			title: "Without a lock",
			blocks: [
				{ type: 'text', text: "La misma forma en una fila que navega, con su icono en el círculo de 40 (<code>t-icircle</code>)." },
				{ type: 'demo', id: "without-a-lock", piece: "LockedRow" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir qué se obtiene con otro plan y llevar a verlo", "Locked row"], ["Una entrada con su icono, sola bajo la identidad de una página", "Locked row, sin candado"], ["Varias filas que abren algo", "List"], ["Una pantalla que aún no tiene nada", "Empty state"]] },
	rules: [
		"<b>Candado, título y detalle.</b> Es una fila (Lists) con el candado en un círculo de 40 en accent-tint, el título en la letra de interfaz y una línea de detalle. El chevron dice que abre algo.",
		"<b>Nombra lo que se obtiene.</b> El título dice qué se obtiene y con qué plan (\"Solicitudes con Plus\"), en una línea. Sin precio y sin \"Mejora\" o \"Pásate\": el beneficio, no la venta.",
		"<b>Lo bloqueado no se dibuja apagado.</b> No hay controles que no responden. Debajo va el estado vacío de la pantalla.",
		"<b>Una sola por pantalla.</b> Arriba de donde estaría lo bloqueado. En ajustes, debajo del grupo del plan.",
		"<b>Un solo color.</b> El candado en acento es el único color de la pantalla (Measured brocade).",
		"<b>Tocarla abre la hoja del plan.</b> Nunca lleva fuera de la app sin avisar.",
		"<b>Solo para quien decide.</b> Solo la ve quien puede cambiar el plan. Las demás personas ven el estado vacío, sin fila.",
		"<b>También sin candado.</b> La misma forma sirve a una fila que navega sin candado: el círculo de 40 con el tinte del acento (t-icircle) como icono al inicio, para una entrada bajo la identidad de una página (Tu tarjeta). El icono dice qué abre."
	]
};
