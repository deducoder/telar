import type { Docs } from './types';

/** The page of the board 04b Line items: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["SwipeRemove"],
			blocks: [
				{ type: 'text', text: "Cosas con cantidad y precio que suman un total, para leer o para ajustar. Una línea que se ajusta se quita deslizándola (<code>SwipeRemove</code>): desliza esta a la izquierda." },
				{ type: 'try', id: "try-line-items", piece: "SwipeRemove" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Para leer y para ajustar, junto a otras piezas." }]
		},
		{
			id: "read",
			level: 3,
			title: "Read",
			blocks: [
				{ type: 'text', text: "Cantidad en muted antes del nombre, detalle debajo, precio a la derecha." },
				{ type: 'demo', id: "read", piece: "LineItems" },
			]
		},
		{
			id: "edit",
			level: 3,
			title: "Edit",
			blocks: [
				{ type: 'text', text: "Cada línea es su propia tarjeta, a 8 de la siguiente, con un stepper chico debajo del nombre." },
				{ type: 'demo', id: "edit", piece: "LineItems" },
			]
		},
		{
			id: "not-available",
			level: 3,
			title: "Not available",
			blocks: [
				{ type: 'text', text: "Lo que ya no se puede pedir va en su propia sección, debajo de las líneas que sí, y solo aparece si hay alguna." },
				{ type: 'demo', id: "not-available", piece: "LineItems" },
			]
		},
		{
			id: "slide-to-remove",
			level: 3,
			title: "Slide to remove",
			blocks: [
				{ type: 'text', text: "Una línea abierta: la acción de quitar se ve en el espacio que la tarjeta deja." },
				{ type: 'demo', id: "slide-to-remove", piece: "SwipeRemove" },
			]
		},
		{
			id: "removed-line",
			level: 3,
			title: "Removed line",
			blocks: [
				{ type: 'text', text: "Desliza una línea más allá de su mitad, o ábrela y toca el bote: queda su lugar con Deshacer 8 s, o hasta que quitas otra." },
				{ type: 'demo', id: "removed-line", piece: "RemovedPlace" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "En reposo no se ve nada de la acción. Abierta se dibuja en Slide to remove." },
				{ type: 'state-table', id: "try-line-items", piece: "SwipeRemove" },
			]
		},
		{
			id: "sliding",
			level: 2,
			title: "Sliding",
			blocks: [
				{ type: 'text', text: "Al deslizar una línea a la izquierda (<code>SwipeRemove</code>), la tarjeta entera se recorre y la acción de quitar crece a su lado, en el espacio que deja." },
				{ type: 'table', head: ["Dónde se suelta", "Qué pasa"], rows: [["Antes de la mitad de la acción", "Regresa"], ["Pasada esa mitad", "Se queda abierta, para tocar el bote"], ["Más allá de la mitad de la tarjeta", "Se quita"]] },
				{ type: 'rules', items: [
					"<b>Solo el bote.</b> La acción es del alto de la tarjeta y con sus esquinas, a 8 de ella: solo el ícono del bote, sin texto, que entra chico y tenue. Las demás líneas no se mueven.",
					"<b>Después resiste.</b> Pasada la acción la tarjeta sigue al dedo con resistencia.",
					"<b>También las no disponibles.</b> Las que ya no se pueden pedir se deslizan igual."
				] },
				{ type: 'text', text: "Al quitarse, la tarjeta termina de irse a la izquierda y la acción llena la línea, con el bote en medio; luego pierde su color y se queda su línea punteada." },
				{ type: 'rules', items: [
					"<b>Vuelve como su lugar.</b> Ahí mismo la línea vuelve dentro como su lugar con Deshacer (<code>RemovedPlace</code> con <code>shape=\"line\"</code> y <code>swiped</code>), atenuada y del mismo alto.",
					"<b>Nada de abajo se mueve.</b> Deshacer va a la derecha, centrado en su alto, como en el lugar de una fila; el precio se va y cada texto se corta a los renglones que tenía en la línea, así que nada de abajo se mueve.",
					"<b>Un cambio más tranquilo.</b> Con menos movimiento la línea se vuelve su lugar con un fundido."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Cosas con cantidad y precio que suman un total", "Line items"], ["Filas que abren algo", "List"], ["Unas cuantas cifras sin líneas", "Figures"]] },
	rules: [
		"<b>El precio es de la línea.</b> Una línea lleva cantidad, nombre, detalle opcional y precio. El precio es el de la línea (cantidad × unitario), a la derecha, en cifras tabulares y en 400.",
		"<b>Leer, juntas; ajustar, sueltas.</b> Para leer, las líneas van en un grupo, separadas por una línea (Group or loose). Para ajustar, cada línea es su propia tarjeta (<code>t-li-cards</code>), a 8 de la siguiente y sin línea entre ellas. El total va fuera y debajo, alineado con el texto de adentro; solo su importe va en 500.",
		"<b>La cantidad cambia de lugar.</b> Para leer, la cantidad va en muted antes del nombre (\"2 × Elemento uno\"). Para ajustar, vive en el stepper chico debajo del nombre.",
		"<b>Chico, pero fácil de tocar.</b> El stepper chico mide 32 de alto con iconos de 20 y el número en 15; cada botón responde en 44 × 44. En 1, el menos se vuelve quitar, en muted.",
		"<b>Quitar en 1 no pregunta.</b> Quitar en 1 es al instante, sin diálogo: la línea deja su lugar con Deshacer (<code>RemovedPlace</code>). Volver a agregar cuesta un toque, así que confirmar sería fricción.",
		"<b>Una abierta a la vez.</b> Una línea que se ajusta se quita deslizándola (<code>SwipeRemove</code>). Una sola queda abierta a la vez: deslizar otra o tocar fuera la regresa, y ese toque no hace nada más.",
		"<b>Hacia abajo, se desplaza.</b> Solo se desliza de lado; un dedo que va hacia abajo desplaza la página.",
		"<b>También con el teclado.</b> La acción, con su nombre para el lector de pantalla, está en el orden del teclado y abre la tarjeta al llegarle el foco.",
		"<b>Deslizar ya confirma.</b> No pregunta, y la línea deja su lugar con Deshacer (<code>RemovedPlace</code>), como lo demás que se quita.",
		"<b>En una tarjeta, la corta.</b> Dentro de una tarjeta se usa la forma corta de Card with actions (Surfaces), sin precio por línea.",
		"<b>Dos maneras de quitar.</b> En 1, el menos se vuelve quitar. Cualquier línea se quita también deslizándola.",
		"<b>Su sección ya lo dice.</b> Cada línea (<code>is-off</code>) se ve a la mitad, con su stepper y la cantidad que tenía, sin etiqueta: su sección ya dice que no está disponible y que no se cobra.",
		"<b>La cantidad no se pierde.</b> Sus botones llevan <code>disabled</code>, así que nadie cambia la cantidad y, cuando vuelve a haber, regresa con ella.",
		"<b>Igual que las demás.</b> Se quita deslizando, como cualquier línea. Mide lo mismo que una línea con stepper."
	]
};
