import type { Docs } from './types';

/** The page of the board 06b Footer: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import 'telar/styles/telar.css';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "mini-footer",
			level: 3,
			title: "Mini footer",
			blocks: [
				{ type: 'demo', id: "mini-footer", piece: "Footer" },
				{ type: 'demo', id: "mini-footer-2", piece: "Footer" },
			]
		},
		{
			id: "content-footer",
			level: 3,
			title: "Content footer",
			blocks: [
				{ type: 'demo', id: "content-footer", piece: "Footer" },
				{ type: 'demo', id: "content-footer-2", piece: "Footer" },
			]
		},
	],
	rules: ["Una pantalla lleva a lo más un pie. El mini va en pantallas del producto (acceso, legales, cuenta) y solo dice \"Hecho con\" y los legales. El de contenido va en páginas del cliente.", "El pie de contenido es un bloque en <code>surface-alt</code> con esquinas de 28 dentro de los márgenes. En escritorio (<code>t-foot--wide</code>) la identidad ocupa 4 columnas, los datos 7 y la franja va en una fila; en un teléfono el mismo pie se apila en una columna.", "Los datos llevan etiqueta en 13 <code>text-muted</code> y valor en 15. Un dato vacío no se dibuja; sin datos, el pie es identidad y franja.", "Los enlaces del pie son sueltos: acento sin línea, la línea aparece en hover. Redes como botones de icono de 44 con <code>aria-label</code>.", "La franja siempre cierra en el mismo orden: autoría, legales, ©."]
};
