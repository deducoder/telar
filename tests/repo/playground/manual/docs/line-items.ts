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
				{ type: 'demo', id: "read", piece: "LineItems" },
			]
		},
		{
			id: "edit",
			level: 3,
			title: "Edit",
			blocks: [
				{ type: 'text', text: "Cada línea es su propia tarjeta, a 8 de la siguiente. Stepper chico debajo del nombre; en 1, el menos se vuelve quitar. Cualquier línea se quita también deslizándola." },
				{ type: 'demo', id: "edit", piece: "LineItems" },
			]
		},
		{
			id: "not-available",
			level: 3,
			title: "Not available",
			blocks: [
				{ type: 'text', text: "Lo que ya no se puede pedir va en su propia sección, debajo de las líneas que sí, y solo aparece si hay alguna. Cada línea (<code>is-off</code>) se ve a la mitad, con su stepper y la cantidad que tenía, sin etiqueta: su sección ya dice que no está disponible y que no se cobra. Sus botones llevan <code>disabled</code>, así que nadie cambia la cantidad y, cuando vuelve a haber, regresa con ella. Se quita deslizando, como cualquier línea. Mide lo mismo que una línea con stepper." },
				{ type: 'demo', id: "not-available", piece: "LineItems" },
			]
		},
		{
			id: "slide-to-remove",
			level: 3,
			title: "Slide to remove",
			blocks: [
				{ type: 'text', text: "Al deslizar una línea a la izquierda (<code>SwipeRemove</code>), la tarjeta entera se recorre y la acción de quitar crece a su lado en el espacio que deja, del alto de la tarjeta y con sus esquinas, a 8 de ella: solo el ícono del bote, sin texto, que entra chico y tenue; las demás líneas no se mueven. Pasada la acción la tarjeta sigue al dedo con resistencia. Al soltarla antes de la mitad de la acción regresa; pasada esa mitad se queda abierta, para tocar el bote; y más allá de la mitad de la tarjeta se quita. Las que ya no se pueden pedir se deslizan igual." },
				{ type: 'demo', id: "slide-to-remove", piece: "SwipeRemove" },
				{ type: 'text', text: "Al quitarse, la tarjeta termina de irse a la izquierda y la acción llena la línea, con el bote en medio; luego pierde su color y se queda su línea punteada, y ahí mismo la línea vuelve dentro como su lugar con Deshacer (<code>RemovedPlace</code> con <code>shape=\"line\"</code> y <code>swiped</code>), atenuada y del mismo alto. Deshacer va a la derecha, centrado en su alto, como en el lugar de una fila; el precio se va y cada texto se corta a los renglones que tenía en la línea, así que nada de abajo se mueve. Con menos movimiento la línea se vuelve su lugar con un fundido." },
				{ type: 'demo', id: "removed-line", piece: "RemovedPlace", caption: "Desliza una línea más allá de su mitad, o ábrela y toca el bote: queda su lugar con Deshacer 8 s, o hasta que quitas otra." },
			]
		},
		{
			id: "line-items-rules",
			level: 3,
			title: "Line items rules",
			blocks: [
				{ type: 'rules', items: ["Una línea lleva cantidad, nombre, detalle opcional y precio. El precio es el de la línea (cantidad × unitario), a la derecha, en cifras tabulares y en 400.", "Para leer, las líneas van en un grupo, separadas por una línea (Group or loose). Para ajustar, cada línea es su propia tarjeta (<code>t-li-cards</code>), a 8 de la siguiente y sin línea entre ellas. El total va fuera y debajo, alineado con el texto de adentro; solo su importe va en 500.", "Para leer, la cantidad va en muted antes del nombre (\"2 × Elemento uno\"). Para ajustar, vive en el stepper chico debajo del nombre.", "El stepper chico mide 32 de alto con iconos de 20 y el número en 15; cada botón responde en 44 × 44. En 1, el menos se vuelve quitar, en muted.", "Quitar en 1 es al instante, sin diálogo: la línea deja su lugar con Deshacer (<code>RemovedPlace</code>). Volver a agregar cuesta un toque, así que confirmar sería fricción.", "Una línea que se ajusta se quita deslizándola (<code>SwipeRemove</code>). Una sola queda abierta a la vez: deslizar otra o tocar fuera la regresa, y ese toque no hace nada más. Solo se desliza de lado; un dedo que va hacia abajo desplaza la página. La acción, con su nombre para el lector de pantalla, está en el orden del teclado y abre la tarjeta al llegarle el foco. Deslizar ya confirma: no pregunta, y la línea deja su lugar con Deshacer (<code>RemovedPlace</code>), como lo demás que se quita.", "Dentro de una tarjeta se usa la forma corta de Card with actions (05 Surfaces), sin precio por línea."] },
			]
		},
	],
};
