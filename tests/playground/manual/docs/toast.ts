import type { Docs } from './types';

/** The page of the board 07c Toast: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Toast"],
			blocks: [
				{ type: 'text', text: "Dice que algo pasó y se va solo en cuatro segundos, en una píldora del ancho de su texto." },
				{ type: 'try', id: "try-toast", piece: "Toast" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Confirma lo que la persona acaba de hacer. Toca cada botón para verlo otra vez." }]
		},
		{
			id: "save-with-a-button",
			level: 3,
			title: "Save with a button",
			blocks: [
				{ type: 'text', text: "Después de guardar un formulario." },
				{ type: 'demo', id: "save-with-a-button", piece: "Toast", drawn: 320 },
			]
		},
		{
			id: "move-in-a-list",
			level: 3,
			title: "Move in a list",
			blocks: [
				{ type: 'text', text: "Dice a dónde se fue lo que se movió." },
				{ type: 'demo', id: "move-in-a-list", piece: "Toast", drawn: 360 },
			]
		},
		{
			id: "mark-as-done",
			level: 3,
			title: "Mark as done",
			blocks: [
				{ type: 'text', text: "Confirma la acción hecha sobre una tarjeta." },
				{ type: 'demo', id: "mark-as-done", piece: "Toast", drawn: 320 },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Cuatro tonos, según lo que pasó." },
				{ type: 'states', id: "tones", piece: "Toast", drawn: 200, states: [
					{ id: "state-success", name: "Listo", text: "Algo salió bien." },
					{ id: "state-info", name: "Info", text: "Algo que conviene saber." },
					{ id: "state-warning", name: "Atención", text: "Salió, pero falta algo." },
					{ id: "state-danger", name: "Error", text: "No salió. Un lector de pantalla lo anuncia como alerta." },
				] },
			]
		},
		{
			id: "motion",
			level: 2,
			title: "Motion",
			blocks: [
				{ type: 'text', text: "Nace de su ícono y se abre hacia su texto; al irse solo, se cierra en su ícono y se desvanece." },
				{ type: 'table', head: ["Paso", "Cuánto dura"], rows: [["Al llegar, el ícono aparece en un círculo de 48", "--motion-base, ease-out"], ["La píldora se abre a su ancho, tras --motion-stagger", "--motion-base, ease-out"], ["El texto llega cuando ya está abierta", "--motion-fast"], ["Al irse solo, el texto se va", "--motion-stagger"], ["La píldora se cierra en su círculo", "--motion-fast, ease-in"], ["El círculo se desvanece", "--motion-fast, ease-in"]] },
				{ type: 'rules', items: [
					"<b>Solo se abre.</b> El ícono crece a su tamaño sin rebote, y nada del toast se escala.",
					"<b>Se va más rápido.</b> Al irse solo se va por donde llegó, más rápido que al llegar.",
					"<b>Nada alrededor se mueve.</b> Los pasos se siguen sin detenerse. Su fondo lo dibujan dos medios círculos y el tramo entre ellos, que solo se mueven con transform: siempre empieza siendo un círculo, la caja mide lo mismo de principio a fin y nada alrededor se mueve."
				] },
				{ type: 'demo', id: "motion", piece: "Toast" },
			]
		},
		{
			id: "gestures",
			level: 2,
			title: "Gestures",
			blocks: [
				{ type: 'text', text: "Con el dedo, el toast se detiene o se quita antes de tiempo." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Lo que cuenta al soltarlo o al regresar", "Lo que le quedaba, con mínimo 2 s"], ["Movimiento para empezar a deslizar", "8"], ["Cuánto sube", "La mitad de lo que sube el dedo"], ["Cuánto cede hacia abajo", "Un tercio, máximo 12"], ["Cuánto se aclara", "50 % cuando el dedo ha subido 96"], ["Cuándo se quita", "Si el dedo sube 32 o si se suelta a más de 0.5 px/ms hacia arriba"], ["Al quitarse", "Se desvanece mientras sube 8 más, acelerando (--motion-base, ease-in)"], ["Al regresar", "Su lugar, con --spring (Motion); su color, sin rebote (--motion-fast, ease-out)"]] },
				{ type: 'rules', items: [
					"<b>Mantener presionado lo detiene.</b> Toma el mismo presionado que las demás piezas, para que se note; al soltarlo vuelve a contar.",
					"<b>Deslizar hacia arriba lo quita.</b> Empieza después de un poco de movimiento, para que un toque con temblor solo lo detenga, y sube menos que el dedo, para que al soltarlo siga en la pantalla y se vea irse.",
					"<b>Nunca se encoge.</b> Mientras sube no se encoge, ni su texto: solo se aclara.",
					"<b>Se va donde lo sueltas.</b> Se desvanece cerca de donde se soltó.",
					"<b>Si no llega, regresa.</b> Vuelve a su lugar y a contar."
				] },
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
				{ type: 'text', text: "Sube la mitad de lo que sube el dedo y se aclara, sin encogerse." },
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
	which: { head: ["Need", "Use"], rows: [["Confirmar que una acción terminó", "Toast"], ["Algo que la persona debe saber mientras siga así", "Notice"], ["Deshacer algo que se quitó", "RemovedPlace"]] },
	rules: [
		"<b>Confirma, no explica.</b> Un toast solo confirma lo que la persona acaba de hacer: ya sabe qué tocó y dónde, así que solo dice que salió. No repite lo que ya se ve.",
		"<b>Una línea basta.</b> Una línea, de dos a cuatro palabras, con el verbo en participio (\"Quitado\", \"Pasó a Sección dos\"); el objeto solo si puede confundirse. Caben unas 30 letras a 328 de ancho: si no cabe, el texto está mal, no el toast.",
		"<b>Lo importante se queda.</b> Un toast nunca lleva lo único que la persona necesita leer: si es importante, es un notice.",
		"<b>Un solo toast a la vez.</b> El nuevo reemplaza al anterior.",
		"<b>Se deshace en su lugar.</b> Un toast no lleva acción y dura 4 s siempre. Lo que se quita de una lista se deshace en su lugar, con <code>RemovedPlace</code>; lo que solo cambia se regresa con su mismo control.",
		"<b>Arriba y a su medida.</b> Va arriba al centro y mide lo que su texto; en desktop, 432 de ancho como máximo.",
		"<b>Quitarlo solo lo adelanta.</b> Quitarlo con el dedo es lo mismo que dejar que se acabe su tiempo.",
		"<b>Menos movimiento, sin abrirse.</b> Con movimiento reducido solo aparece y se desvanece (120), sin abrirse ni rebotar. Al deslizarlo sube con el dedo sin encogerse, porque lo mueve la persona; al quitarse se desvanece donde se soltó y al regresar vuelve sin rebote.",
		"<b>En escritorio no hay gestos.</b> Se detiene con el puntero encima, como siempre.",
		"<b>El gesto es un atajo.</b> El lector de pantalla lo anuncia con role=\"status\" (alert si es de error); como no tiene nada que tocar, el foco no pasa por él.",
		"<b>Nada lo tapa.</b> Nivel 4: flota sobre todo, también sobre una hoja abierta.",
		"<b>El tono no va en el fondo.</b> Va sobre la superficie elevada con su línea: el tono va en el ícono y en la letra, en claro y en oscuro."
	]
};
