import type { Docs } from './types';

/** The page of the board 04b Line items: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import 'telar/styles/telar.css';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "line-items",
			level: 2,
			title: "Line items",
			blocks: [
				{ type: 'text', text: "Cosas con cantidad y precio que suman un total, para leer o para ajustar. Teléfonos a tamaño real (360 × 760)." },
			]
		},
		{
			id: "read",
			level: 3,
			title: "Read",
			blocks: [
				{ type: 'text', text: "Cantidad en muted antes del nombre, detalle debajo, precio a la derecha." },
				{ type: 'demo', id: "read", piece: "LineItems", phone: { gap: 16 } },
			]
		},
		{
			id: "edit",
			level: 3,
			title: "Edit",
			blocks: [
				{ type: 'text', text: "Stepper chico debajo del nombre; en 1, el menos se vuelve quitar." },
				{ type: 'demo', id: "edit", piece: "LineItems", phone: { gap: 16 } },
			]
		},
		{
			id: "line-items-rules",
			level: 3,
			title: "Line items rules",
			blocks: [
				{ type: 'rules', items: ["Una línea lleva cantidad, nombre, detalle opcional y precio. El precio es el de la línea (cantidad × unitario), a la derecha, en cifras tabulares y en 400.", "Las líneas van en un grupo, separadas por una línea (Group or loose). El total va fuera y debajo, alineado con el texto de adentro; solo su importe va en 500.", "Para leer, la cantidad va en muted antes del nombre (\"2 × Elemento uno\"). Para ajustar, vive en el stepper chico debajo del nombre.", "El stepper chico mide 32 de alto con iconos de 20 y el número en 15; cada botón responde en 44 × 44. En 1, el menos se vuelve quitar, en muted.", "Quitar en 1 es al instante, sin diálogo: la línea se va y un toast arriba ofrece Deshacer durante 6 s. Volver a agregar cuesta un toque, así que confirmar sería fricción.", "Dentro de una tarjeta se usa la forma corta de Card with actions (05 Surfaces), sin precio por línea."] },
			]
		},
	],
};
