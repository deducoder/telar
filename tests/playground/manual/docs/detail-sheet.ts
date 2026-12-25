import type { Docs } from './types';

/** The page of the board 09b Detail sheet: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import SidePanel from 'telar/components/SidePanel.svelte';",
	sections: [
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
			]
		},
		{
			id: "1-medium",
			level: 3,
			title: "1 · Medium",
			blocks: [
				{ type: 'text', text: "Abre a dos tercios, con la tarjeta marcada detrás. Cabecera: X, título y hora; sin check y sin menú. Rechazar y Aceptar cierran el contenido en dos columnas y se desplazan con él; una solicitud corta las muestra sin desplazar." },
				{ type: 'demo', id: "1-medium", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "2-long",
			level: 3,
			title: "2 · Long",
			blocks: [
				{ type: 'text', text: "Si el contenido no cabe, la hoja se expande como cualquier hoja (05b) y las decisiones aparecen al terminar de leer. Nada queda fijo abajo." },
				{ type: 'demo', id: "2-long", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "3-busy",
			level: 3,
			title: "3 · Busy",
			blocks: [
				{ type: 'text', text: "Al tocar Aceptar la hoja deja de responder al instante; pasados 300 ms, Aceptar muestra el indicador y \"Aceptando\" (01 Buttons). Mientras tanto, Rechazar y la X no responden." },
				{ type: 'demo', id: "3-busy", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "4-confirm-reject",
			level: 3,
			title: "4 · Confirm reject",
			blocks: [
				{ type: 'text', text: "Rechazar pide confirmar con el diálogo de 05 Surfaces encima de la hoja. Volver regresa a la hoja como estaba." },
				{ type: 'demo', id: "4-confirm-reject", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "5-decided",
			level: 3,
			title: "5 · Decided",
			blocks: [
				{ type: 'text', text: "Al decidir, la hoja se cierra, la tarjeta sale de su columna y un toast lo confirma (07c)." },
				{ type: 'demo', id: "5-decided", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "6-one-action",
			level: 3,
			title: "6 · One action",
			blocks: [
				{ type: 'text', text: "Un elemento con una sola acción la lleva al final a todo el ancho. Sin acciones, el contenido termina sin botones." },
				{ type: 'demo', id: "6-one-action", piece: "SidePanel", flush: true },
			]
		},
		{
			id: "7-options-from-the-card",
			level: 3,
			title: "7 · Options from the card",
			blocks: [
				{ type: 'text', text: "La hoja de detalle no tiene menú. Las opciones del elemento se abren desde el ⋮ de su tarjeta, en una <code>Sheet</code> con las acciones; lo destructivo va al final y pide confirmar. Una tarjeta sin opciones no lleva ⋮." },
				{ type: 'demo', id: "7-options-from-the-card", piece: "SidePanel", flush: true },
			]
		},
	],
	rules: ["El detalle de un elemento es el panel lateral en escritorio (09 Desktop) y una hoja en tablet y teléfono, con el mismo contenido y las mismas acciones.", "La hoja de detalle no edita nada, así que no lleva check: cierra con la X, deslizando hacia abajo o con Escape.", "A la derecha de la cabecera va a lo más un botón: en tablet, el modo de vista (open_in_full); en el teléfono, nada.", "El estado va en la cabeza, bajo el título: primero en la línea de detalle y centrado con ella, con su símbolo y su nombre, en su tono y sin relleno. Nunca suelto arriba del contenido ni encima de las decisiones: la cabeza dice qué es y en qué va. Si la línea no cabe, el estado queda solo y lo demás baja, sin el punto.", "El contenido lleva el mismo aire arriba y abajo: 24 bajo la cabeza, 16 entre bloques y 24 antes de las decisiones (t-sheet--detail): nunca más aire abajo que arriba, o el contenido se ve apilado arriba.", "No tiene menú. Las opciones del elemento viven en el ⋮ de su tarjeta o fila; en escritorio el panel conserva su botón de opciones.", "Las decisiones sobre el elemento cierran el contenido: dos en dos columnas, la secundaria a la izquierda y la principal a la derecha; una sola, a todo el ancho. Se desplazan con el contenido; nunca quedan fijas abajo.", "Las mismas decisiones siguen en la tarjeta, para decidir sin abrir el detalle.", "El lugar se lee como información, en pequeño y sin enlaces: dirección, referencia y número; la línea que falta no se escribe, nunca «Sin referencia». Llamar y Ver ubicación van debajo como un par de terciarias del mismo ancho, porque la hoja ya tiene su primaria y su secundaria en sus decisiones; si solo hay una, va a todo el ancho, y sin ninguna queda la información (t-place).", "Ocupada una decisión, la otra y la X no responden hasta que termina. Lo que no se deshace se confirma con un diálogo encima de la hoja, uno a la vez."]
};
