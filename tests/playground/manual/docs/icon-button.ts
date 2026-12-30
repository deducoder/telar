import type { Docs } from './types';

/** The page of IconButton: the button that only has an icon, and the text with its name. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["IconButton"],
			blocks: [
				{ type: 'text', text: "Un ícono solo, sin texto a la vista. Su nombre (<code>label</code>) aparece al lado con el puntero, con el teclado o al mantener el dedo, y es lo que oye un lector de pantalla." },
				{ type: 'try', id: "try-icon-button", piece: "IconButton" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." }]
		},
		{
			id: "in-a-header",
			level: 3,
			title: "In a header",
			blocks: [
				{ type: 'text', text: "Las dos acciones de una página, sin fondo propio: la pastilla (<code>HeadPill</code>) pone el suyo." },
				{ type: 'demo', id: "in-a-header", piece: "IconButton" },
			]
		},
		{
			id: "in-a-row",
			level: 3,
			title: "In a row",
			blocks: [
				{ type: 'text', text: "Al final de cada fila, sin fondo para que no compita. Su nombre dice de cuál fila es: «Quitar Portada», no solo «Quitar»." },
				{ type: 'demo', id: "in-a-row", piece: "IconButton" },
			]
		},
		{
			id: "over-an-image",
			level: 3,
			title: "Over an image",
			blocks: [
				{ type: 'text', text: "El flotante lleva superficie y sombra propias, así que se distingue sobre cualquier foto." },
				{ type: 'demo', id: "over-an-image", piece: "IconButton" },
			]
		},
		{
			id: "while-it-waits",
			level: 3,
			title: "While it waits",
			blocks: [
				{ type: 'text', text: "Con <code>busy</code> no repite la acción: el ícono sale y entra el anillo, sin cambiar de tamaño. Tócalo para verlo." },
				{ type: 'demo', id: "while-it-waits", piece: "IconButton" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. El de peligro sin fondo conserva su rojo, y desactivado cada uno es el mismo botón a la mitad." },
				{ type: 'state-table', id: "try-icon-button", piece: "IconButton" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Una acción con un ícono que se reconoce sin leer", "IconButton"], ["Una acción que necesita palabras para entenderse", "Button"], ["Copiar un dato", "CopyButton con iconOnly"], ["Varias acciones detrás de un ícono", "Menu"], ["Dos acciones en la cabecera de una página", "IconButton con text, dentro de HeadPill"], ["Explicar un control que ya tiene nombre", "Tooltip"]] },
	rules: [
		"<b>Siempre con nombre.</b> <code>label</code> es obligatorio: sin él, el tipo marca el error al compilar.",
		"<b>El nombre dice qué hace.</b> Un verbo y una línea: «Compartir», «Quitar Portada». No nombra el ícono.",
		"<b>Se toca en 44.</b> También cuando se ve más chico, con <code>small</code>. Junto a un campo o a un botón con texto, <code>large</code> le da su mismo alto.",
		"<b>Tonal si no hay razón para otra.</b> Primaria para la acción principal, secundaria para su alternativa, sin fondo dentro de filas y barras, y flotante solo sobre contenido.",
		"<b>El rojo solo quita.</b> <code>danger</code> va en lo que quita o elimina, y no en la primaria.",
		"<b>Si navega, es un enlace.</b> Con <code>href</code> se ve igual y funciona sin JavaScript.",
		"<b>El nombre también sale desactivado.</b> Con el puntero encima se sabe qué era. Por qué no se puede va escrito cerca de él."
	]
};
