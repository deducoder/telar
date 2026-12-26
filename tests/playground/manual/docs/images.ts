import type { Docs } from './types';

/** The page of the board 08 Images: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "ratios",
			level: 2,
			title: "Ratios",
			components: ["LazyImage"],
			blocks: [
				{ type: 'text', text: "Cuatro proporciones. La imagen llena su caja (object-fit: cover) y la caja nunca cambia de tamaño al cargar." },
				{ type: 'demo', id: "ratios", piece: "LazyImage" },
			]
		},
		{
			id: "radius-by-context",
			level: 2,
			title: "Radius by context",
			blocks: [
				{ type: 'text', text: "La esquina de la imagen sigue a la pieza que la contiene: adentro = afuera − margen (11 Radius)." },
				{ type: 'demo', id: "radius-by-context", piece: "LazyImage" },
			]
		},
		{
			id: "on-and-without-an-image",
			level: 2,
			title: "On and without an image",
			blocks: [
				{ type: 'demo', id: "on-and-without-an-image", piece: "LazyImage" },
			]
		},
		{
			id: "loading-and-error",
			level: 2,
			title: "Loading and error",
			blocks: [
				{ type: 'demo', id: "loading-and-error", piece: "LazyImage" },
			]
		},
	],
	rules: [
		"<b>Toda imagen con significado lleva texto alternativo.</b> La decorativa lleva alt vacío.",
		"<b>No se pone texto sobre una foto.</b> Si hace falta, va debajo o en una pieza aparte.",
		"<b>Los botones suben un nivel.</b> Un botón sobre una foto sube al nivel 2 (float) para leerse sobre cualquier imagen.",
		"<b>También en palabras.</b> Una imagen nunca es la única forma de entender algo: el título dice lo mismo en palabras.",
		"<b>Los tintes son de ejemplo.</b> El relleno de ejemplo de Telar son los tintes de marca; un producto muestra sus propias fotos.",
		"<b>Subir es otra pieza.</b> Para subir una imagen se usa Upload, en 03 Inputs."
	]
};
