import type { Docs } from './types';

/** The page of the board 05c Scanner: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "scanner",
			level: 2,
			title: "Scanner",
			components: ["Scanner"],
			blocks: [
				{ type: 'text', text: "Leer un código con la cámara para encontrar algo. Escribir el código siempre es el respaldo. Teléfonos a tamaño real (360 × 760); la imagen de la cámara es ilustrativa." },
				{ type: 'text', text: "<code>Scanner</code> se quita en la v0.16.0. Mientras tanto funciona igual." },
			]
		},
		{
			id: "buscando",
			level: 3,
			title: "Buscando",
			blocks: [
				{ type: 'text', text: "La cámara llena la pantalla; lo que va encima flota en nivel 2 y sigue el tema." },
				{ type: 'demo', id: "buscando", piece: "Scanner", flush: true },
			]
		},
		{
			id: "encontrado",
			level: 3,
			title: "Encontrado",
			blocks: [
				{ type: 'text', text: "Sube una hoja con el resultado y su único paso. Cerrarla vuelve a la cámara." },
				{ type: 'demo', id: "encontrado", piece: "Scanner", flush: true },
			]
		},
		{
			id: "no-se-puede-completar",
			level: 3,
			title: "No se puede completar",
			blocks: [
				{ type: 'text', text: "Sin botón; una línea dice cuándo se podrá." },
				{ type: 'demo', id: "no-se-puede-completar", piece: "Scanner", flush: true },
			]
		},
		{
			id: "no-encontrado",
			level: 3,
			title: "No encontrado",
			blocks: [
				{ type: 'text', text: "Un toast arriba; la cámara sigue lista para el siguiente." },
				{ type: 'demo', id: "no-encontrado", piece: "Scanner", flush: true },
			]
		},
		{
			id: "a-mano",
			level: 3,
			title: "A mano",
			blocks: [
				{ type: 'text', text: "Una caja por carácter, centradas; la etiqueta y la ayuda a la izquierda." },
				{ type: 'demo', id: "a-mano", piece: "Scanner", flush: true },
			]
		},
		{
			id: "sin-permiso",
			level: 3,
			title: "Sin permiso",
			blocks: [
				{ type: 'text', text: "La pantalla toma el tema y ofrece escribir el código." },
				{ type: 'demo', id: "sin-permiso", piece: "Scanner", flush: true },
			]
		},
		{
			id: "scanner-rules",
			level: 3,
			title: "Scanner rules",
			blocks: [
				{ type: 'rules', items: [
					"<b>Es una pantalla completa.</b> Se abre desde una acción (\"Leer código\") y se cierra con la X, deslizando o con Escape.",
					"<b>La cámara no cambia de tema.</b> La imagen de la cámara es igual en los dos modos; lo que va encima flota en nivel 2 y sigue el tema. Las esquinas del visor van en Papel, el único trazo directo sobre la imagen.",
					"<b>Cada control en su lugar.</b> Arriba: cerrar a la izquierda y linterna a la derecha. Al centro: el visor de 240 y una indicación de una línea. Abajo: \"Escribir el código\", siempre visible.",
					"<b>Directo a lo que sigue.</b> Al leer, sube una hoja con el resultado y su único paso. Si no se puede avanzar, una línea dice cuándo se podrá y no hay botón.",
					"<b>Sin resultado, sigue leyendo.</b> Si no hay nada con ese código, un toast de error arriba y la cámara sigue lista.",
					"<b>Una hoja a la vez.</b> Nunca una hoja sobre otra: la del resultado y la de escribir el código se reemplazan; cerrar cualquiera vuelve a la cámara.",
					"<b>Sin cámara, se escribe.</b> Sin permiso de cámara, la pantalla toma el tema y muestra un estado vacío con \"Escribir el código\" como acción principal."
				] },
			]
		},
	],
};
