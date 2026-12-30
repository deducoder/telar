import type { Docs } from './types';

/** The page of the board 08 Images: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["LazyImage"],
			blocks: [
				{ type: 'text', text: "La imagen llena su caja (object-fit: cover) y la caja nunca cambia de tamaño al cargar." },
				{ type: 'try', id: "try-images", piece: "LazyImage" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde va, junto a otras piezas." }]
		},
		{
			id: "radius-by-context",
			level: 3,
			title: "Radius by context",
			blocks: [
				{ type: 'text', text: "La esquina de la imagen sigue a la pieza que la contiene: adentro = afuera − margen (Radius)." },
				{ type: 'demo', id: "radius-by-context", piece: "LazyImage" },
			]
		},
		{
			id: "on-and-without-an-image",
			level: 3,
			title: "On and without an image",
			blocks: [
				{ type: 'text', text: "Un botón sobre la imagen sube al nivel 2; sin imagen, queda surface-alt con su icono." },
				{ type: 'demo', id: "on-and-without-an-image", piece: "LazyImage" },
			]
		},
		{
			id: "loading-and-error",
			level: 3,
			title: "Loading and error",
			blocks: [
				{ type: 'text', text: "Mientras carga, un esqueleto con la misma proporción; si no carga, el icono avisa y el espacio no se mueve." },
				{ type: 'demo', id: "loading-and-error", piece: "LazyImage" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Cargada, con error y sin foto. La imagen no responde al toque." },
				{ type: 'state-table', id: "try-images", piece: "LazyImage" },
			]
		},
		{
			id: "ratios",
			level: 2,
			title: "Ratios",
			blocks: [
				{ type: 'text', text: "Cuatro proporciones." },
				{ type: 'table', head: ["Proporción", "Para"], rows: [["1:1", "Miniatura, avatar, cuadrícula"], ["4:3", "Tarjeta"], ["16:9", "Cabecera, portada"], ["3:4", "Retrato"]] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Mostrar una foto que puede tardar o faltar", "LazyImage"], ["Subir una imagen", "FileUpload"], ["Mostrar a una persona en un círculo", "Avatar"]] },
	rules: [
		"<b>Toda imagen con significado lleva texto alternativo.</b> La decorativa lleva alt vacío.",
		"<b>No se pone texto sobre una foto.</b> Si hace falta, va debajo o en una pieza aparte.",
		"<b>Los botones suben un nivel.</b> Un botón sobre una foto sube al nivel 2 (float) para leerse sobre cualquier imagen.",
		"<b>También en palabras.</b> Una imagen nunca es la única forma de entender algo: el título dice lo mismo en palabras.",
		"<b>Los tintes son de ejemplo.</b> El relleno de ejemplo de Telar son los tintes de marca; un producto muestra sus propias fotos.",
		"<b>Subir es otra pieza.</b> Para subir una imagen se usa FileUpload."
	]
};
