import type { Docs } from './types';

/** The page of the board 01 Buttons. It starts with `Button`; `BottomAction` and `AddButton` have a section each, which starts with its own example to try. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Button"],
			blocks: [
				{ type: 'text', text: "Cuatro jerarquías, y dos rojas para quitar algo. El acento solo pinta la primaria, y así se ve cuál es la acción principal." },
				{ type: 'try', id: "try-button", piece: "Button" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [
				{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." },
			]
		},
		{
			id: "in-a-form",
			level: 3,
			title: "In a form",
			blocks: [
				{ type: 'text', text: "Guarda lo que se escribió y, mientras espera, dice «Guardando». Tócalo para verlo." },
				{ type: 'demo', id: "in-a-form", piece: "Button" },
			]
		},
		{
			id: "disabled-with-its-reason",
			level: 3,
			title: "Disabled with its reason",
			blocks: [
				{ type: 'text', text: "Un botón a todo el ancho que no se puede usar dice por qué, debajo de él: <code>disabled</code> con su razón en <code>disabledReason</code>. No responde, y un lector de pantalla oye la razón junto con el botón. Los botones de un par de decisiones no llevan razón." },
				{ type: 'demo', id: "disabled-with-its-reason", piece: "Button" },
			]
		},
		{
			id: "in-a-card",
			level: 3,
			title: "In a card",
			blocks: [
				{ type: 'text', text: "En el pie de una tarjeta ya son los chicos, sin escribir nada. La que avanza es la primaria y va a la derecha." },
				{ type: 'demo', id: "in-a-card", piece: "Button" },
			]
		},
		{
			id: "in-a-row",
			level: 3,
			title: "In a row",
			blocks: [
				{ type: 'text', text: "Con ícono (<code>t-btn--icon</code>), el ícono va antes del texto. En cada fila va la tonal chica: se ve sin competir con la principal." },
				{ type: 'demo', id: "in-a-row", piece: "Button" },
			]
		},
		{
			id: "over-content",
			level: 3,
			title: "Over content",
			blocks: [
				{ type: 'text', text: "El flotante (<code>t-btn--float</code>) lleva superficie y sombra propias, en nivel 2, y se distingue sobre un mapa o una foto." },
				{ type: 'demo', id: "over-content", piece: "Button" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos." },
				{ type: 'text', text: "Hover y pressed salen de la regla de Interaction states, y el foco es un anillo de 1.5 que sigue la forma." },
				{ type: 'state-table', id: "try-button", piece: "Button" },
				{ type: 'text', text: "Un botón cuya acción espera al servidor lleva <code>busy</code> y <code>busyLabel</code>. Su texto sale y luego entra el anillo con la palabra de la espera, como «Guardando»." },
				{ type: 'rules', items: [
					"<b>Una espera corta no se ve.</b> El anillo aparece solo si pasa de 300 ms.",
					"<b>Nada se mueve.</b> El botón no cambia de ancho al esperar, conserva el foco y no repite la acción."
				] },
			]
		},
		{
			id: "hierarchies",
			level: 2,
			title: "Hierarchies",
			blocks: [
				{ type: 'text', text: "Cuatro jerarquías, de más a menos peso: primaria, tonal, secundaria y terciaria. Cada una existe con texto y con ícono, con el mismo relleno, contorno y color: se elige por importancia, no por forma." },
				{ type: 'table', head: ["Botón", "Normal", "Con su otra clase"], rows: [["Con texto", "48", "40, con <code>t-btn--small</code>"], ["De ícono", "44", "48, con <code>t-iconbtn--large</code>"]] },
				{ type: 'rules', items: [
					"<b>Desactivado, pesa la mitad.</b> Es el mismo botón a la mitad.",
					"<b>Dos rojas, dos pasos.</b> La terciaria roja (<code>danger</code>) abre la confirmación; la destructiva, dentro de ella, confirma la pérdida."
				] },
				{ type: 'demo', id: "hierarchies", piece: "Button" },
			]
		},
		{
			id: "sizes",
			level: 2,
			title: "Sizes",
			blocks: [
				{ type: 'text', text: "Dos alturas y un ancho completo." },
				{ type: 'table', head: ["Medida", "Dónde va"], rows: [["48", "La acción principal de una vista"], ["40 (<code>t-btn--small</code>)", "Dentro de una tarjeta o de una sección; en el pie de una tarjeta ya mide 40 sin escribir nada"], ["Todo el ancho, hasta 432 (<code>t-btn--block</code>)", "La acción que cierra un paso"]] },
				{ type: 'rules', items: [
					"<b>El toque nunca baja de 44.</b> Es el mínimo en cualquier caso: el de 40 también se toca en 44."
				] },
			]
		},
		{
			id: "text-button-placement",
			level: 2,
			title: "Text button placement",
			blocks: [
				{ type: 'text', text: "Un botón de texto va donde dice sobre qué actúa." },
				{ type: 'rules', items: [
					"<b>Alineado, con el fondo adentro.</b> Con <code>t-btn--flush</code>, su caja, la que pinta al presionarlo, empieza donde empieza el texto; su letra o su ícono quedan adentro, nunca su fondo afuera.",
					"<b>Mide lo que cualquier botón.</b> 48, o 40 con <code>t-btn--small</code>, que se toca en 44.",
					"<b>Centrado, con su clase.</b> Con <code>t-btn--center</code>, en un bloque o en una columna."
				] },
				{ type: 'text', text: "Alineado: actúa sobre la dirección de arriba." },
				{ type: 'demo', id: "text-button-aligned", piece: "Button" },
				{ type: 'text', text: "Centrado: va solo al final y actúa sobre todo el detalle." },
				{ type: 'demo', id: "text-button-centered", piece: "Button" },
				{ type: 'rules', items: [
					"<b>Alineado, junto a lo suyo.</b> Si actúa sobre lo que tiene arriba, se alinea con ese texto: «Ver ubicación» bajo una dirección, «Quitar» bajo el campo que quita.",
					"<b>Centrado, si va solo.</b> Si va solo al final y actúa sobre toda la pantalla, va centrado, como la acción de cierre de una hoja.",
					"<b>La letra no se corre.</b> Nunca la letra corrida hacia dentro del texto sobre el que actúa.",
					"<b>El del final, al centro.</b> Nunca un botón de texto suelto alineado a la izquierda al final de una pantalla."
				] },
			]
		},
		{
			id: "bottom-action",
			level: 2,
			title: "Bottom action",
			components: ["BottomAction"],
			blocks: [
				{ type: 'text', text: "La única primaria de una pantalla pública, de bloque y con su sombra, fija al pie (<code>t-actionbar</code>, <code>BottomAction</code>)." },
				{ type: 'try', id: "try-bottom-action", piece: "BottomAction" },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Ancho", "Hasta 432, centrada"], ["Del fondo o del área segura", "24, en la misma línea que la barra de pestañas"], ["Del último elemento de la lista", "24"]] },
				{ type: 'table', head: ["Estado", "Qué hace"], rows: [["Normal", "Lleva a su destino, también sin JavaScript."], ["Quieta", "A la mitad y sin sombra, pero responde; un lugar cerrado que aún deja ver lo elegido."], ["Esperando", "No acepta otro toque y, pasados 300 ms, muestra el anillo, que con menos movimiento no gira."], ["Deshabilitada", "A la mitad, sin sombra, y no responde."]] },
				{ type: 'states', id: "bottom-action-fade", piece: "BottomAction", flush: true, states: [
					{ id: "bottom-action-scroll", name: "Al desplazar", text: "Lo que pasa por debajo se difumina y se desvanece hacia el fondo de la página mientras se desplaza, así la acción nunca se confunde con el contenido." },
					{ id: "bottom-action-end", name: "Al final", text: "Al final de la lista, el último elemento se detiene 24 arriba de ella y el desvanecido se apaga: se ve completo y nítido." },
				] },
				{ type: 'rules', items: [
					"<b>Sin otra que compita.</b> Es la única primaria de la pantalla: ninguna otra primaria la acompaña.",
					"<b>El contenido se desvanece.</b> Lo que pasa por debajo lleva el desvanecido detrás: nunca pasa nítido bajo la acción.",
					"<b>Alineada con las demás barras.</b> Nunca a 16 del fondo: quedaría más abajo que las otras barras de Telar.",
					"<b>Sin franja detrás.</b> Nunca sobre una franja que llega al borde: tiñe la barra de Safari y tapa contenido."
				] },
			]
		},
		{
			id: "decision-pair",
			level: 2,
			title: "Decision pair",
			blocks: [
				{ type: 'text', text: "Dos respuestas que pesan lo mismo cierran una hoja o una pantalla de flujo (<code>t-decide</code>): primero la otra respuesta, como secundaria con su contorno, y al final el siguiente paso, como primaria, o destructiva si quita algo." },
				{ type: 'rules', items: [
					"<b>Lado a lado, si caben.</b> Van lado a lado en columnas iguales, a 8, mientras cada etiqueta con 16 de cada lado cabe en media fila; si alguna no cabe, se apilan a todo el ancho con el siguiente paso arriba.",
					"<b>Nunca media fila vacía.</b> Una sola respuesta ocupa toda la fila."
				] },
				{ type: 'demo', id: "decision-pair", piece: "Button" },
				{ type: 'text', text: "En una hoja de detalle, el par cierra el contenido. El producto elige si se desplaza con él o se queda fijo en el pie." },
				{ type: 'demo', id: "decision-pair-in-a-sheet", piece: "Button", screen: 420 },
				{ type: 'text', text: "En una pantalla de flujo, el par va en la zona de abajo, en el lugar de la acción principal." },
				{ type: 'demo', id: "decision-pair-in-a-flow", piece: "FlowScreen", flush: true },
				{ type: 'rules', items: [
					"<b>Una primaria y una secundaria.</b> Las respuestas de una decisión son una primaria, o destructiva, y una secundaria: así se ven igual lado a lado y apiladas, miden lo mismo, también su fondo al pasar o tocar, y la otra respuesta nunca se lee como una salida.",
					"<b>Las dos pesan igual.</b> Nunca la principal a todo el ancho y la de texto debajo del ancho de su etiqueta: se leen como dos importancias y no como dos respuestas.",
					"<b>Manda el texto del botón.</b> Se apilan por lo que dicen sus botones, nunca por un ancho de pantalla.",
					"<b>Not this: posponer o saltar.</b> «Ahora no» o «Hacerlo después» no es una respuesta del par. Va como botón de texto centrado (<code>t-btn--center</code>) debajo de una sola primaria."
				] },
			]
		},
		{
			id: "link",
			level: 2,
			title: "Link",
			blocks: [
				{ type: 'text', text: "Navega a otro lugar; no hace una acción. Si cambia datos, es un botón." },
				{ type: 'text', text: "Un solo enlace, y el contexto decide la línea." },
				{ type: 'rules', items: [
					"<b>Suelto, sin línea.</b> En su propia línea, en una fila o en un pie va en acento, y la línea aparece en hover.",
					"<b>En un párrafo, con línea.</b> Con <code>t-link--inline</code> va en el color del texto con la línea al 40 % y toma el acento en hover."
				] },
				{ type: 'demo', id: "link", piece: "Link" },
				{ type: 'text', text: "<b>Al mantenerlo presionado.</b> Si no lleva a otra dirección, es un botón." },
				{ type: 'rules', items: [
					"<b>Sin el menú del navegador.</b> Ningún enlace abre el menú del navegador: ni un control ni un enlace a otra pantalla de la app, y tampoco una pieza con forma o un enlace de texto que sale de la app, como uno a otro sitio, a un teléfono o a un correo.",
					"<b>Esa marca no es de Telar.</b> Lo que el iPhone marca al mantenerlo son los renglones de su texto con sus propias esquinas, y su vista previa no es de Telar.",
					"<b>Lo que sale, con HoldMenu.</b> En su lugar, lo que sale de la app abre el menú de Telar al mantenerlo con el dedo (<code>HoldMenu</code>, una sola vez en la raíz de la app): la pieza se queda presionada y junto a ella salen Abrir, Copiar enlace y Compartir; un toque fuera solo lo cierra."
				] },
				{ type: 'text', text: "En el teléfono, mantén presionada la fila o el enlace." },
				{ type: 'demo', id: "link-held", piece: "Link" },
				{ type: 'rules', items: [
					"<b>Lo demás, con un botón.</b> Lo que se tenga que copiar o compartir de algo que no es un enlace se ofrece con un botón.",
					"<b>El producto puede cambiarlo.</b> Para cambiar un enlace, <code>data-hold=\"menu\"</code> lo conserva y <code>data-hold=\"none\"</code> lo quita; en un componente es la propiedad <code>hold</code>."
				] },
			]
		},
		{
			id: "add-button",
			level: 2,
			title: "Add button",
			components: ["AddButton"],
			blocks: [
				{ type: 'text', text: "Para agregar a una lista o a un grupo que crece: «Agregar…» como terciaria chica con el «+», debajo de lo que crece. Con <code>AddButton</code>, o con <code>t-add</code> alrededor del botón." },
				{ type: 'try', id: "try-add-button", piece: "AddButton" },
				{ type: 'text', text: "Bajo una lista." },
				{ type: 'demo', id: "add-under-a-list", piece: "AddButton" },
				{ type: 'text', text: "Bajo un grupo." },
				{ type: 'demo', id: "add-under-a-group", piece: "AddButton" },
				{ type: 'rules', items: [
					"<b>Siempre al centro.</b> Va centrado en todas partes.",
					"<b>Agrega, no termina.</b> No es la primaria de la pantalla: agrega, no completa la pantalla.",
					"<b>Que no compita.</b> Nunca una secundaria a todo el ancho para agregar: compite con la primaria.",
					"<b>El «+» no se corre.</b> Nunca el «+» alineado al borde del contenido, corrido hacia fuera.",
					"<b>Si no cabe, baja.</b> Una etiqueta larga baja de línea y sigue centrada."
				] },
			]
		},
	],
	which: { head: ["Need", "Use", "Not"], rows: [["La acción que completa la pantalla", "Primary, una sola por pantalla", "Dos primarias juntas"], ["Una acción de apoyo que se ve sin competir con la principal", "Tonal", "Una segunda primaria"], ["Una salida o alternativa a la principal", "Secondary", "Primary en gris"], ["Una acción menor o repetida en una lista", "Tertiary (Text o icono sin relleno) o Small", "Primary en cada fila"], ["Quitar algo", "Text danger que abre una confirmación; Destructive dentro de ella", "Destructive suelto en la pantalla"], ["Ir a otra página", "Link", "Botón que solo navega"], ["Crear desde una lista larga", "Crear en la cabecera, a la izquierda de la pastilla", "Un botón que flota sobre la lista"], ["La acción principal de una pantalla pública", "Bottom action, fija al pie", "Un botón propio al final del contenido"], ["Agregar a una lista o a un grupo que crece", "Add button, centrado debajo", "Una secundaria a todo el ancho"]] },
	rules: [
		"<b>Una pantalla tiene una sola primaria.</b> Es su camino principal (One main path).",
		"<b>El botón dice qué hace.</b> La etiqueta es un verbo con lo que hace: Guardar, Crear, Eliminar. Nada de \"Aceptar\" o \"Sí\".",
		"<b>Lo que ya se sabe, sobra.</b> Un botón nombra solo la acción cuando su título, su sección o su fila ya nombran sobre qué actúa: «Quitar» en una sección de turnos, no «Quitar turno»; «Agregar» en la página de productos, no «Agregar nuevo producto».",
		"<b>El nombre completo se oye.</b> El nombre que oye un lector de pantalla sí dice sobre qué actúa (<code>aria-label=\"Quitar turno de la mañana\"</code>).",
		"<b>Lejos, lo dice completo.</b> Un botón que queda solo, lejos de lo que nombra, sí lo dice en pantalla.",
		"<b>Se alinea la caja, no la letra.</b> Al borde de un bloque, lo que se alinea con el borde es la caja del botón, la que pinta al presionarlo o al pasar el puntero, nunca su letra o su ícono: su fondo nunca se sale del bloque. Sí: «Quitar» con su caja en el borde del campo y su letra adentro. No: la letra en el borde y el fondo afuera.",
		"<b>Dos respuestas, un par.</b> Dos botones juntos como respuestas de una decisión son el par de decisiones: una secundaria y una primaria, la primaria a la derecha y arriba cuando se apilan.",
		"<b>Di por qué no se puede.</b> Un botón desactivado explica por qué cerca de él; si no se puede explicar, mejor no mostrarlo.",
		"<b>Crear nunca flota sobre la lista.</b> Va en la cabecera de la pestaña.",
		"<b>En un texto, con línea.</b> Un enlace dentro de texto corrido siempre lleva su línea: el acento no llega a 3:1 contra el texto en ningún acento y modo (WCAG 1.4.1). Suelto la omite porque su posición ya dice que es un enlace."
	]
};
