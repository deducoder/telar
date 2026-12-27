import type { Docs } from './types';

/** The page of CopyButton: the one button that copies a text. The canvas does not draw it. */
export const docs: Docs = {
	sections: [
		{
			id: "copy-button",
			level: 2,
			title: "Copy button",
			components: ["CopyButton"],
			blocks: [
				{ type: 'text', text: "Tócalo y el texto (<code>value</code>) queda listo para pegarse." },
				{ type: 'rules', items: [
					"<b>Dice que ya copió.</b> El ícono cambia por una palomita y el botón dice «Copiado» durante 2 segundos; un lector de pantalla también lo oye.",
					"<b>No empuja nada.</b> Su ancho no cambia, así que no mueve lo que tiene al lado."
				] },
				{ type: 'demo', id: "copy-button", piece: "CopyButton", caption: "Toca uno y pega el texto en el campo de abajo." },
			]
		},
		{
			id: "icon-only",
			level: 2,
			title: "Icon only",
			blocks: [
				{ type: 'text', text: "Junto al dato que copia basta el ícono (<code>iconOnly</code>). No se ve su nombre, así que <code>label</code> dice qué copia: «Copiar correo», no solo «Copiar»." },
				{ type: 'demo', id: "icon-only", piece: "CopyButton" },
			]
		},
		{
			id: "when-it-cannot-copy",
			level: 2,
			title: "When it cannot copy",
			blocks: [
				{ type: 'text', text: "Si el navegador no deja copiar, el ícono cambia por un tache y el botón dice «No se copió» durante 2 segundos." },
				{ type: 'demo', id: "when-it-cannot-copy", piece: "CopyButton", caption: "Aquí no hay texto que copiar: así se ve la respuesta." },
				{ type: 'rules', items: [
					"<b>El tache también se oye.</b> Con solo ícono se ve el tache y un lector de pantalla oye el texto.",
					"<b>Lo ya copiado se conserva.</b> Si no hay nada que copiar responde igual, y lo que la persona ya tenía copiado se queda como estaba.",
					"<b>El texto queda a la vista.</b> El texto que no se pudo copiar se ve en la pantalla, para que la persona pueda seleccionarlo."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Copiar un texto con un toque", "CopyButton"], ["Mostrar un código con su QR y copiarlo", "QrCode, con el código escrito y un CopyButton"], ["Mostrar el código de un ejemplo y copiarlo", "CodeBlock"], ["Copiar la dirección de un enlace al mantenerlo", "HoldMenu"]] },
	rules: [
		"<b>Discreto, no primaria.</b> Con texto va en tonal; en solo ícono, sin relleno. No es la primaria de la pantalla, salvo que copiar sea lo único que se hace ahí.",
		"<b>Un solo aviso.</b> El botón ya dice que se copió: no se repite con un toast.",
		"<b>Al lado del texto.</b> Va junto a lo que copia, para que se entienda qué texto es."
	]
};
