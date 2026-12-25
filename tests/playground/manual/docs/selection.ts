import type { Docs } from './types';

/** The page of the board 02 Selection: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "pill-and-segmented",
			level: 2,
			title: "Pill and segmented",
			components: ["OptionGroup"],
			blocks: [
				{ type: 'text', text: "Las dos marcan lo elegido con el tinte del acento, no con un anillo." },
				{ type: 'demo', id: "pill-and-segmented", piece: "Pill", caption: "Pill filtra o elige entre opciones sueltas. Segmented cambia la vista entre dos a cuatro opciones fijas." },
			]
		},
		{
			id: "common-choices",
			level: 3,
			title: "Common choices",
			blocks: [
				{ type: 'text', text: "De dos a cuatro opciones cortas y fijas, de una sola elección: se reparten el ancho por partes iguales." },
				{ type: 'demo', id: "common-choices", piece: "Pill" },
			]
		},
		{
			id: "segmented-in-a-form",
			level: 3,
			title: "Segmented in a form",
			blocks: [
				{ type: 'text', text: "Con <code>name</code>, el segmentado (<code>OptionGroup</code>) es un campo del formulario: cada segmento lleva un radio real y el formulario manda la opción elegida, también sin JavaScript." },
				{ type: 'demo', id: "segmented-in-a-form", piece: "Pill", caption: "Dos y tres opciones en un formulario." },
				{ type: 'rules', items: [
					"<b>El segmentado es un control.</b> Muestra solo lo que se puede elegir.",
					"<b>Con una razón, va en filas.</b> Si una opción necesita explicar por qué no se puede, va en filas y no en un segmentado. Con <code>Choice</code>, la fila se queda a la vista, apagada, no responde y su segunda línea dice por qué (<code>detail</code>).",
					"<b>La elegida siempre está disponible.</b> Si la opción elegida deja de estar disponible, el producto elige otra antes de dibujar.",
					"<b>Sin segmentos apagados.</b> Nunca un segmento deshabilitado a la mitad.",
					"<b>Se nota el cambio.</b> Al tocar otra opción la marca se desliza hasta ella; sin JavaScript cambia sin deslizarse.",
					"<b>También con el teclado.</b> Con el teclado, las flechas cambian la elegida y se ve el anillo de foco de Telar.",
					"<b>Sin alternativas, no se dibuja.</b> Una opción que no está disponible no aparece, y con menos de dos el segmentado no se dibuja."
				] },
			]
		},
		{
			id: "scrolling-pills",
			level: 3,
			title: "Scrolling pills",
			blocks: [
				{ type: 'text', text: "Para secciones o filtros que pueden no caber (<code>t-pills--scroll</code>): la fila llega a los dos bordes de la pantalla y se corta en el derecho, y se desliza de lado con el dedo." },
				{ type: 'demo', id: "scrolling-pills", piece: "Pill", caption: "Al inicio, deslizada hasta el final y como filtro debajo de un segmentado." },
				{ type: 'rules', items: [
					"<b>Juntas desde el margen.</b> Nunca estirar las pastillas para llenar el ancho cuando caben: la fila cambiaría de forma al agregar o quitar una sección. Si caben, quedan juntas desde el margen.",
					"<b>El corte ya avisa.</b> Sin flechas ni sombras: el corte en el borde dice que hay más.",
					"<b>Igual bajo un segmentado.</b> Bajo un segmentado va la misma fila: el segmentado cambia la vista y las pastillas filtran lo que muestra.",
					"<b>Alineada con la página.</b> La primera y la última pastilla respetan el margen de la página.",
					"<b>Pocas y fijas, repartidas.</b> Si son de dos a cuatro opciones cortas y fijas, va la fila que reparte el ancho (<code>t-pills--fill</code>)."
				] },
			]
		},
		{
			id: "switch",
			level: 2,
			title: "Switch",
			blocks: [
				{ type: 'text', text: "Aplica el cambio en el momento. Siempre va en una línea con su etiqueta a la izquierda. El componente <code>Switch</code> tiene su página." },
				{ type: 'demo', id: "switch", piece: "Switch" },
			]
		},
		{
			id: "check-and-radio",
			level: 2,
			title: "Check and radio",
			blocks: [
				{ type: 'text', text: "Check para varias opciones, radio para una." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["La pieza", "20"], ["Área de toque, con su etiqueta", "44"]] },
				{ type: 'demo', id: "check-and-radio", piece: "CheckRadio" },
			]
		},
		{
			id: "choice-row",
			level: 2,
			title: "Choice row",
			blocks: [
				{ type: 'text', text: "Para elegir una opción: la opción con su etiqueta en una fila." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Alto de la fila", "52"], ["Anillo de la elegida", "1.5, en acento"]] },
				{ type: 'rules', items: [
					"<b>La elegida siempre se ve.</b> El anillo marca la elegida, así se ve aunque la fila tenga detalle.",
					"<b>Varias, con otra pieza.</b> Para elegir varias, <code>Choice</code> con <code>multiple</code>."
				] },
				{ type: 'demo', id: "choice-row", piece: "ChoiceRow" },
			]
		},
		{
			id: "with-a-second-line",
			level: 3,
			title: "With a second line",
			blocks: [
				{ type: 'text', text: "Cuando la opción necesita decir dónde, cuándo o cuánto tarda, la etiqueta lleva una segunda línea en 13 muted." },
				{ type: 'rules', items: [
					"<b>Lo corto no baja.</b> El detalle corto se queda a la derecha."
				] },
				{ type: 'demo', id: "with-a-second-line", piece: "ChoiceRow" },
			]
		},
		{
			id: "fields-that-open",
			level: 2,
			title: "Fields that open",
			blocks: [
				{ type: 'text', text: "Cuando una opción o una casilla pide más datos, va en su propia tarjeta (<code>t-opens</code>) y sus campos viven dentro, debajo de su línea, en un <code>fieldset</code> dentro de <code>t-opens-fields</code>." },
				{ type: 'text', text: "Con <code>Choice</code>, los campos de una opción se abren dentro de su grupo; esta tarjeta es para una casilla y para quien usa solo las clases." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Entre tarjetas seguidas dentro de un campo (<code>t-field</code>)", "8"], ["Los campos al abrirse", "Bajan 8 mientras aparecen"], ["Los campos al cerrarse", "Suben 8 mientras se desvanecen"], ["Los campos con menos movimiento", "Aparecen y desaparecen en 120 ms"]] },
				{ type: 'rules', items: [
					"<b>Un solo borde.</b> La opción elegida crece con un solo borde del acento, el de la tarjeta.",
					"<b>Primero se abre el espacio.</b> Al abrirse, primero crece su espacio dentro de la tarjeta, que empuja lo de abajo, y los campos llegan enteros cuando ya hay lugar. Es uno de los tres tamaños que Telar anima, con el de los campos de <code>Choice</code> y el del error de <code>Switch</code>.",
					"<b>Al cerrar, primero los campos.</b> Al elegir otra opción o desmarcar la casilla, los campos se van primero, después su espacio se cierra más rápido y no se envían.",
					"<b>Con menos movimiento, sin crecer.</b> El espacio cambia de una vez y los campos solo aparecen y desaparecen.",
					"<b>Lo cerrado no se envía.</b> Para que los campos cerrados no se envíen, la página carga <code>hold.js</code>: sin JavaScript se ocultan igual, pero el navegador los envía."
				] },
				{ type: 'demo', id: "fields-that-open-option", piece: "ChoiceRow", caption: "Una opción elegida con sus campos; otra con los suyos, cerrada; y una sin campos." },
				{ type: 'demo', id: "fields-that-open-check", piece: "ChoiceRow", caption: "Una casilla marcada con sus campos, que se guardan con el botón de guardar de la hoja." },
				{ type: 'text', text: "Cuando un interruptor tiene campos, va en su propio grupo y sus campos van sueltos debajo, a 16." },
				{ type: 'text', text: "La variante de la tarjeta con interruptor (<code>.t-opens&gt;.t-line</code>) se quitó en v0.14.0: un interruptor dentro de la tarjeta ya no abre sus campos." },
				{ type: 'demo', id: "switch-with-fields", piece: "Switch", caption: "Un interruptor con su campo suelto debajo y, aparte, el grupo de los que solo se encienden o apagan." },
				{ type: 'rules', items: [
					"<b>Los campos, con su opción.</b> Lo que abre campos va en su propia tarjeta, y sus campos viven dentro de ella.",
					"<b>Los que no abren, juntos.</b> Los interruptores que solo se encienden o apagan pueden compartir grupo.",
					"<b>Un borde a la vez.</b> Nunca dos bordes del acento uno dentro de otro.",
					"<b>Se sabe quién los pidió.</b> Nunca los campos debajo de toda la lista de opciones: no se sabe cuál opción los pidió.",
					"<b>El interruptor no espera.</b> Un interruptor aplica al tocarlo, siempre: nunca va en la tarjeta que abre campos, que espera al botón de guardar.",
					"<b>El botón guarda los campos.</b> Los campos de un interruptor se muestran mientras está encendido y los guarda el botón de guardar de la hoja, que no toca al interruptor."
				] },
			]
		},
		{
			id: "several-in-a-group",
			level: 2,
			title: "Several in a group",
			components: ["MultiChoice"],
			blocks: [
				{ type: 'text', text: "<code>MultiChoice</code> se quita en la v0.16.0: usa <code>Choice</code> con <code>multiple</code>, que tiene su página. Mientras tanto funciona igual." },
				{ type: 'text', text: "Para elegir varias opciones que se guardan con el formulario, MultiChoice: las opciones son filas de un grupo, separadas por una línea, con el nombre a la izquierda y el cuadro a la derecha." },
				{ type: 'rules', items: [
					"<b>Toda la fila se toca.</b> Toma la forma de una fila de enlace; el foco del teclado rodea la fila.",
					"<b>La segunda línea explica.</b> La segunda línea (<code>detail</code>) dice qué hace la opción o por qué no se puede elegir.",
					"<b>Las listas largas, aparte.</b> Con más de seis opciones, una fila con las elegidas abre su sección con las mismas filas."
				] },
				{ type: 'demo', id: "several-in-a-group", piece: "MultiChoice" },
			]
		},
		{
			id: "one-in-a-group",
			level: 2,
			title: "One in a group",
			components: ["OneChoice"],
			blocks: [
				{ type: 'text', text: "<code>OneChoice</code> se quita en la v0.16.0: usa <code>Choice</code>, que tiene su página. Mientras tanto funciona igual." },
				{ type: 'text', text: "Para elegir una opción de una lista que se guarda con el formulario, OneChoice: las opciones son filas de un grupo, separadas por una línea, con el nombre a la izquierda y el círculo a la derecha, igual que las de varias opciones." },
				{ type: 'rules', items: [
					"<b>Toda la fila se toca.</b> Toma la misma forma que una fila de varias y el foco del teclado rodea la fila; elegir una deja de elegir la otra.",
					"<b>La segunda línea explica.</b> La segunda línea (<code>detail</code>) dice qué hace la opción o por qué no se puede elegir.",
					"<b>Las listas largas, aparte.</b> Con más de seis opciones, una fila con la elegida abre su sección con las mismas filas, y la elegida vuelve a la fila con Listo."
				] },
				{ type: 'demo', id: "one-in-a-group", piece: "OneChoice" },
			]
		},
		{
			id: "group-of-options",
			level: 2,
			title: "Group of options",
			blocks: [
				{ type: 'text', text: "Un grupo de opciones de un formulario lleva su nombre como título, en la letra de interfaz con peso 500, y debajo una ayuda breve, como «Elige una opción»." },
				{ type: 'rules', items: [
					"<b>El grupo también se oye.</b> Es un <code>fieldset</code> con <code>t-fieldset</code> y su <code>legend</code>: el lector de pantalla dice el nombre del grupo al llegar a cada opción.",
					"<b>Con aire entre grupos.</b> Dos grupos seguidos quedan separados como dos secciones de un formulario."
				] },
				{ type: 'demo', id: "group-of-options", piece: "ChoiceRow" },
			]
		},
		{
			id: "swatch",
			level: 2,
			title: "Swatch",
			blocks: [
				{ type: 'demo', id: "swatch", piece: "OptionGroup", caption: "Elige un color de un conjunto cerrado. El anillo, en el contorno del botón Secondary, marca el elegido sin pesar más que el color; el nombre va al lado o en su etiqueta." },
			]
		},
		{
			id: "days-of-the-week",
			level: 2,
			title: "Days of the week",
			components: ["Days"],
			blocks: [
				{ type: 'text', text: "Siete círculos con dos letras, para elegir uno o varios días." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Cada círculo", "40"], ["Entre círculos", "8"], ["Los siete juntos", "7 × 40 + 6 × 8 = 328, el ancho de un teléfono de 360"]] },
				{ type: 'demo', id: "days-of-the-week", piece: "Days" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Prender o apagar algo que aplica ya", "Switch"], ["Elegir varias opciones en un formulario que se guarda", "Choice con multiple: filas de un grupo con el cuadro a la derecha"], ["Elegir una opción de una lista en un formulario que se guarda", "Choice: filas de un grupo con el círculo a la derecha"], ["Elegir una opción entre dos a seis", "Radio o Choice row · one"], ["Más de seis opciones de una", "Choice: una fila que abre su hoja"], ["Encontrar una opción entre decenas o cientos", "Autocomplete"], ["Aceptar una sola cosa y enviarla con un formulario", "Checkbox"], ["Elegir varias de más de seis en un formulario", "Una fila con las elegidas (\"Dos, Cinco\" · \"2 de 9\") que abre su sección con las mismas filas"], ["Elegir días de la semana", "Days"], ["Elegir un valor entre dos a cuatro opciones comunes", "Pills a todo el ancho (Common choices)"], ["Filtrar una lista", "Pill"], ["Elegir una vista entre dos a cuatro fijas", "Segmented"], ["Cambiar el contenido dentro de la misma página", "Tabs"]] },
	rules: [
		"<b>Lo elegido siempre se ve.</b> Elegido en una fila de una opción (choice row) es anillo; en una fila de varias, el cuadro marcado; en una píldora o segmento, tinte. Así lo elegido se ve aunque la fila tenga detalle o fondo.",
		"<b>El interruptor aplica ya.</b> Un switch nunca espera a un botón Guardar; si el cambio necesita guardarse, es un check.",
		"<b>Lo que aplica ya, en pills.</b> Fuera de un formulario, elegir entre dos y cuatro opciones que aplican ya (como el tema: Automático, Claro, Oscuro) va en pills a todo el ancho (Common choices) y aplica al tocar, igual que el switch. Dentro de un formulario, la misma elección espera a Guardar.",
		"<b>Toda la fila responde al toque.</b> No solo la pieza de 20.",
		"<b>Lo no disponible se explica.</b> Una opción que no se puede elegir se queda visible, apagada y con la razón en su detalle.",
		"<b>Una sola letra confunde.</b> Días: dos letras (Lu, Ma, Mi, Ju, Vi, Sá, Do) con el nombre completo en aria-label; una sola letra no sirve (Martes y Miércoles serían M). Lo elegido es tinte, como la pill. Debajo, la ayuda dice en palabras lo que quedó (\"Martes y jueves\", \"De lunes a viernes\", \"Todos los días\").",
		"<b>Partes iguales, sin hueco.</b> Las opciones comunes (de dos a cuatro, cortas, fijas y de una sola elección) van a todo el ancho, en partes iguales con 8 entre ellas y el texto centrado, para no dejar hueco. Filtros que se suman, listas que cambian o textos largos siguen a su ancho. Si cambia lo que se ve debajo, son Tabs.",
		"<b>La segunda línea distingue.</b> Choice row con segunda línea (t-choice--2): nombre en 16 y debajo, en 13/18 muted, lo que distingue la opción (dirección, horario, tiempo). Puede partirse en dos renglones; más que eso va en lo que abre la opción. El detalle corto (precio) sigue a la derecha y el control se centra con el bloque. Apagada: is-off con la insignia muted en lugar del detalle."
	]
};
