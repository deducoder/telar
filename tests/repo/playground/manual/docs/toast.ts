import type { Docs } from './types';

/** The page of the board 07c Toast: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import Toast from 'telar/components/Toast.svelte';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "toast",
			level: 2,
			title: "Toast",
			blocks: [
				{ type: 'text', text: "Nivel 4: flota sobre todo, también sobre una hoja abierta. Dice que algo pasó y se va solo en cuatro segundos; con Deshacer, en seis." },
				{ type: 'demo', id: "toast", piece: "Toast" },
			]
		},
		{
			id: "gestures",
			level: 2,
			title: "Gestures",
			blocks: [
				{ type: 'text', text: "Mantener presionado lo detiene y toma el presionado de 05 Interaction states, para que se note; al soltarlo vuelve a contar lo que le quedaba, con mínimo 2 s. Deslizar hacia arriba lo quita: empieza tras 8 de movimiento, para que tocar Deshacer siga siendo un toque, y sigue al dedo 1:1; hacia abajo se resiste (un tercio, máximo 12). Se quita si sube 32 o si se suelta a más de 0.5 px/ms hacia arriba: sigue subiendo y se desvanece con la salida (260, ease-exit). Si no llega, regresa con --spring (12 Motion) y vuelve a contar, con mínimo 2 s." },
			]
		},
		{
			id: "resting",
			level: 3,
			title: "Resting",
			blocks: [
				{ type: 'text', text: "Cuenta 4 s, o 6 con Deshacer." },
				{ type: 'demo', id: "resting", piece: "Toast" },
			]
		},
		{
			id: "touch-and-hold",
			level: 3,
			title: "Touch and hold",
			blocks: [
				{ type: 'text', text: "Presionado y el tiempo detenido." },
				{ type: 'demo', id: "touch-and-hold", piece: "Toast" },
			]
		},
		{
			id: "drag-up",
			level: 3,
			title: "Drag up",
			blocks: [
				{ type: 'text', text: "Sigue al dedo hacia arriba." },
				{ type: 'demo', id: "drag-up", piece: "Toast" },
			]
		},
		{
			id: "released-before-32",
			level: 3,
			title: "Released before 32",
			blocks: [
				{ type: 'text', text: "Regresa con --spring y vuelve a contar." },
				{ type: 'demo', id: "released-before-32", piece: "Toast" },
			]
		},
	],
	rules: ["Un toast confirma lo que la persona acaba de hacer: ya sabe qué tocó y dónde, así que solo dice que salió. Una línea, de dos a cuatro palabras, con el verbo en participio (\"Quitado\", \"Pasó a Sección dos\"); el objeto solo si puede confundirse. No repite lo que ya se ve. Con Deshacer caben unas 20 letras a 328 de ancho, sin acción unas 30: si no cabe, el texto está mal, no el toast.", "Un toast nunca lleva lo único que la persona necesita leer: si es importante, es un notice.", "Un solo toast a la vez; el nuevo reemplaza al anterior.", "Un toast lleva como máximo una acción, y solo Deshacer, en texto subrayado; con ella dura 6 s en vez de 4. En desktop va arriba al centro, con 432 de ancho máximo.", "Quitar un toast con Deshacer es aceptar lo hecho, igual que dejar que se acabe el tiempo. Deshacer solo con su botón.", "Con movimiento reducido sigue al dedo, porque lo mueve la persona; al quitarse solo se desvanece (120) y al regresar vuelve sin rebote.", "En escritorio no hay gestos: se detiene con el puntero encima o con el foco, como siempre.", "El gesto es un atajo: el lector de pantalla lo anuncia con role=\"status\" y Deshacer se alcanza con el foco."]
};
