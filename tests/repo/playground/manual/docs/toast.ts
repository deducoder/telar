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
				{ type: 'text', text: "Nivel 4: flota sobre todo, también sobre una hoja abierta. Dice que algo pasó y se va solo en cuatro segundos. Es una píldora del ancho de su texto, sobre la superficie elevada con su línea: el tono va en el ícono y en la letra, en claro y en oscuro." },
				{ type: 'demo', id: "toast", piece: "Toast" },
			]
		},
		{
			id: "gestures",
			level: 2,
			title: "Gestures",
			blocks: [
				{ type: 'text', text: "Mantener presionado lo detiene y toma el presionado de 05 Interaction states, para que se note; al soltarlo vuelve a contar lo que le quedaba, con mínimo 2 s. Deslizar hacia arriba lo quita: empieza tras 8 de movimiento, para que un toque con temblor solo lo detenga, y sigue al dedo 1:1; hacia abajo se resiste (un tercio, máximo 12). Se quita si sube 32 o si se suelta a más de 0.5 px/ms hacia arriba: sigue subiendo y se desvanece con la salida (260, ease-exit). Si no llega, regresa con --spring (12 Motion) y vuelve a contar, con mínimo 2 s." },
			]
		},
		{
			id: "resting",
			level: 3,
			title: "Resting",
			blocks: [
				{ type: 'text', text: "Cuenta 4 s, siempre." },
				{ type: 'demo', id: "resting", piece: "Toast" },
			]
		},
		{
			id: "touch-and-hold",
			level: 3,
			title: "Touch and hold",
			blocks: [
				{ type: 'text', text: "Presionado y el tiempo detenido." },
			]
		},
		{
			id: "drag-up",
			level: 3,
			title: "Drag up",
			blocks: [
				{ type: 'text', text: "Sigue al dedo hacia arriba." },
			]
		},
		{
			id: "released-before-32",
			level: 3,
			title: "Released before 32",
			blocks: [
				{ type: 'text', text: "Regresa con --spring y vuelve a contar." },
			]
		},
	],
	rules: ["Un toast solo confirma lo que la persona acaba de hacer: ya sabe qué tocó y dónde, así que solo dice que salió. Una línea, de dos a cuatro palabras, con el verbo en participio (\"Quitado\", \"Pasó a Sección dos\"); el objeto solo si puede confundirse. No repite lo que ya se ve. Caben unas 30 letras a 328 de ancho: si no cabe, el texto está mal, no el toast.", "Un toast nunca lleva lo único que la persona necesita leer: si es importante, es un notice.", "Un solo toast a la vez; el nuevo reemplaza al anterior.", "Un toast no lleva acción y dura 4 s siempre. Lo que se quita de una lista se deshace en su lugar, con <code>RemovedPlace</code>; lo que solo cambia se regresa con su mismo control.", "Va arriba al centro y mide lo que su texto; en desktop, 432 de ancho como máximo.", "Quitarlo con el dedo es lo mismo que dejar que se acabe su tiempo.", "Con movimiento reducido sigue al dedo, porque lo mueve la persona; al quitarse solo se desvanece (120) y al regresar vuelve sin rebote.", "En escritorio no hay gestos: se detiene con el puntero encima, como siempre.", "El gesto es un atajo: el lector de pantalla lo anuncia con role=\"status\" (alert si es de error); como no tiene nada que tocar, el foco no pasa por él."]
};
