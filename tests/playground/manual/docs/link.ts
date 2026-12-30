import type { Docs } from './types';

/** The page of Link: a text that leads to another place, alone or inside a paragraph, and what holding any link does. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Link"],
			blocks: [
				{ type: 'text', text: "Navega a otro lugar; no hace una acción. Si cambia datos, es un botón. Suelto va en acento y sin línea; con <code>inline</code> va dentro de un párrafo, con su línea." },
				{ type: 'try', id: "try-link", piece: "Link" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas." }]
		},
		{
			id: "under-a-list",
			level: 3,
			title: "Under a list",
			blocks: [
				{ type: 'text', text: "Lleva a la lista completa. Empieza donde empieza la lista y dice qué se va a ver." },
				{ type: 'demo', id: "under-a-list", piece: "Link" },
			]
		},
		{
			id: "under-a-field",
			level: 3,
			title: "Under a field",
			blocks: [
				{ type: 'text', text: "Lleva a otra pantalla, junto al campo al que se refiere. La acción de la pantalla sigue siendo su botón." },
				{ type: 'demo', id: "under-a-field", piece: "Link" },
			]
		},
		{
			id: "in-a-long-text",
			level: 3,
			title: "In a long text",
			blocks: [
				{ type: 'text', text: "Con <code>inline</code> no cambia el alto del renglón ni compite con lo que se lee. Lo que dice nombra el lugar, nunca «clic aquí»." },
				{ type: 'demo', id: "in-a-long-text", piece: "Link" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. Señalado y presionado sale su línea completa. Al presionarlo se oscurece, o se aclara en oscuro, y con el foco un anillo toma el lugar de la línea." },
				{ type: 'state-table', id: "try-link", piece: "Link" },
				{ type: 'rules', items: [
					"<b>Suelto, sin línea.</b> En su propia línea, en una fila o en un pie va en acento, porque su posición ya dice que es un enlace; la línea sale al señalarlo y al presionarlo, y con el teclado el anillo toma su lugar.",
					"<b>En un párrafo, con línea.</b> Con <code>inline</code> va en el color del texto con la línea al 40 % y toma el acento al señalarlo. Con las clases es <code>t-link t-link--inline</code>."
				] },
			]
		},
		{
			id: "when-it-is-held",
			level: 2,
			title: "When it is held",
			blocks: [
				{ type: 'text', text: "<b>Al mantenerlo presionado.</b> Si no lleva a otra dirección, es un botón." },
				{ type: 'rules', items: [
					"<b>Sin el menú del navegador.</b> Ningún enlace abre el menú del navegador: ni un control ni un enlace a otra pantalla de la app, y tampoco una pieza con forma o un enlace de texto que sale de la app, como uno a otro sitio, a un teléfono o a un correo.",
					"<b>Esa marca no es de Telar.</b> Lo que el iPhone marca al mantenerlo son los renglones de su texto con sus propias esquinas, y su vista previa no es de Telar.",
					"<b>Lo que sale, con HoldMenu.</b> En su lugar, lo que sale de la app abre el menú de Telar al mantenerlo con el dedo (<code>HoldMenu</code>, una sola vez en la raíz de la app): la pieza se queda presionada y junto a ella salen Abrir, Copiar enlace y Compartir; un toque fuera solo lo cierra."
				] },
				{ type: 'text', text: "En el teléfono, mantén presionada la fila o el enlace." },
				{ type: 'demo', id: "when-it-is-held", piece: "Link" },
				{ type: 'rules', items: [
					"<b>Lo demás, con un botón.</b> Lo que se tenga que copiar o compartir de algo que no es un enlace se ofrece con un botón.",
					"<b>El producto puede cambiarlo.</b> Para cambiar un enlace, <code>data-hold=\"menu\"</code> lo conserva y <code>data-hold=\"none\"</code> lo quita, también en <code>Link</code>; en un componente que recibe una lista de enlaces es la propiedad <code>hold</code>."
				] },
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Llevar a otra página con un texto", "Link"], ["Llevar a otra página desde un párrafo", "Link con inline"], ["Hacer algo o cambiar datos", "Button"], ["Llevar a otra página con solo un ícono", "IconButton con href"], ["Abrir un elemento de una lista", "Row"], ["Pasar entre las páginas de una lista", "Pagination"], ["Copiar una dirección", "CopyButton"]] },
	rules: [
		"<b>Dice a dónde lleva.</b> «Ver todos los pedidos», nunca «Ver más» ni «clic aquí»: un lector de pantalla puede leer los enlaces solos, sin lo que los rodea.",
		"<b>En un texto, con línea.</b> Un enlace a media frase siempre va con <code>inline</code>, que le pone su línea: el acento no llega a 3:1 contra el texto en ningún acento y modo (WCAG 1.4.1).",
		"<b>No es la acción principal.</b> Lo que completa la pantalla es un botón, aunque lleve a otra página."
	]
};
