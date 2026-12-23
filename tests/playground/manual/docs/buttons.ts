import type { Docs } from './types';

/** The page of the board 01 Buttons: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import Button from 'telar/components/Button.svelte';",
	sections: [
		{
			id: "variants",
			level: 2,
			title: "Variants",
			blocks: [
				{ type: 'text', text: "Las cuatro jerarquías y las dos rojas. El acento solo pinta la primaria: es el brocado medido de la portada." },
				{ type: 'demo', id: "variants", piece: "Button" },
			]
		},
		{
			id: "hierarchies",
			level: 2,
			title: "Hierarchies",
			blocks: [
				{ type: 'text', text: "Cuatro jerarquías, de más a menos peso: primaria, tonal, secundaria y terciaria. Cada una existe con texto y con ícono, con el mismo relleno, contorno y color: se elige por importancia, no por forma. El de texto mide 48, y 40 con <code>t-btn--small</code>; el de ícono mide 44 y 48 con <code>t-iconbtn--large</code>. Desactivado, es el mismo botón a la mitad." },
				{ type: 'demo', id: "hierarchies", piece: "Button" },
			]
		},
		{
			id: "how-many",
			level: 2,
			title: "How many",
			blocks: [
				{ type: 'text', text: "Cuántos botones de cada tipo lleva una pantalla u hoja, y para qué." },
				{ type: 'table', head: ["Tipo", "Cuántos, por pantalla u hoja", "Para qué"], rows: [["Primaria", "Una, como máximo", "El siguiente paso. Si no hay uno claro, no hay primaria."], ["Secundaria", "Una, como máximo, y solo junto a la primaria", "La otra respuesta de la misma decisión: forman el par."], ["Terciaria", "Las que hagan falta, de dos en dos como máximo por fila", "Acciones sobre un dato (llamar, ver ubicación) o la otra respuesta cuando ya hay una secundaria en pantalla. Con más de dos juntas, una lista de acciones o un menú."], ["De ícono, en la cabecera", "Una sola, o una pastilla de dos", "A la izquierda, lo de más valor; a la derecha, la alternativa."], ["De ícono, en una tarjeta", "Una", "Los ajustes de la cosa misma (tarjeta de resumen)."]] },
				{ type: 'text', text: "Una hoja que la cumple: una primaria y una secundaria en sus decisiones, y un par de terciarias para actuar sobre el lugar. Botones juntos siempre miden lo mismo." },
				{ type: 'demo', id: "how-many", piece: "Button", flush: true },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Hover y pressed salen de la regla de 05 Interaction states. El foco es un anillo de 1.5 que sigue la forma." },
				{ type: 'demo', id: "states", piece: "Button" },
				{ type: 'text', text: "Los botones de icono siguen los mismos estados. El de peligro sin relleno conserva su rojo, y desactivado cada uno es el mismo botón a la mitad." },
				{ type: 'demo', id: "icon-states", piece: "Button" },
			]
		},
		{
			id: "sizes",
			level: 2,
			title: "Sizes",
			blocks: [
				{ type: 'text', text: "Dos alturas y un ancho completo. 48 es el de la acción principal de una vista. 40 (<code>t-btn--small</code>) va dentro de una tarjeta o de una sección; en el pie de una tarjeta ya mide 40 sin escribir nada. 44 es el mínimo de toque en cualquier caso: el de 40 también se toca en 44." },
				{ type: 'demo', id: "sizes", piece: "Button" },
			]
		},
		{
			id: "text-button-placement",
			level: 2,
			title: "Text button placement",
			blocks: [
				{ type: 'text', text: "Un botón de texto va donde dice sobre qué actúa. Alineado, con <code>t-btn--flush</code>: su caja, la que pinta al presionarlo, empieza donde empieza el texto, y mide lo que cualquier botón: 48, o 40 con <code>t-btn--small</code>, que se toca en 44; su letra o su ícono quedan adentro, nunca su fondo afuera. Centrado, con <code>t-btn--center</code>, en un bloque o en una columna." },
				{ type: 'demo', id: "text-button-aligned", piece: "Button", caption: "Alineado: actúa sobre la dirección de arriba." },
				{ type: 'demo', id: "text-button-centered", piece: "Button", caption: "Centrado: va solo al final y actúa sobre todo el detalle." },
				{ type: 'rules', items: ["Si actúa sobre lo que tiene arriba, se alinea con ese texto: «Ver ubicación» bajo una dirección, «Quitar» bajo el campo que quita.", "Si va solo al final y actúa sobre toda la pantalla, va centrado, como la acción de cierre de una hoja.", "Nunca la letra corrida hacia dentro del texto sobre el que actúa.", "Nunca un botón de texto suelto alineado a la izquierda al final de una pantalla."] },
			]
		},
		{
			id: "icon-button",
			level: 2,
			title: "Icon button",
			blocks: [
				{ type: 'text', text: "Un icono solo, 44 de toque, y 48 con <code>t-iconbtn--large</code>. Lleva siempre nombre accesible (aria-label)." },
				{ type: 'demo', id: "icon-button", piece: "Button" },
			]
		},
		{
			id: "floating-action",
			level: 2,
			title: "Floating action",
			blocks: [
				{ type: 'text', text: "Obsoleto: <code>Fab</code> sigue funcionando hasta v0.12.0, que lo quita. Crear va en la cabecera de la pestaña, a la izquierda de la pastilla (<code>t-headpill</code>), o solo si no hay alternativa: en <code>TabScreen</code>, con <code>actions</code>." },
				{ type: 'demo', id: "create-in-the-header", piece: "PageHead", caption: "Lo que lo reemplaza: crear y buscar en la cabecera." },
				{ type: 'text', text: "Una primaria en el nivel 2: tapa contenido, así que lleva sombra. Al desplazar se pliega a 56 y deja solo el icono." },
				{ type: 'demo', id: "floating-action", piece: "Button", screen: 200 },
			]
		},
		{
			id: "with-a-tab-bar-at-the-top",
			level: 3,
			title: "With a tab bar · at the top",
			blocks: [
				{ type: 'text', text: "Extendido: dice qué crea." },
				{ type: 'demo', id: "with-a-tab-bar-at-the-top", piece: "Button", screen: 200 },
			]
		},
		{
			id: "with-a-tab-bar-scrolled",
			level: 3,
			title: "With a tab bar · scrolled",
			blocks: [
				{ type: 'text', text: "Plegado a 56 para tapar menos de la lista." },
				{ type: 'demo', id: "with-a-tab-bar-scrolled", piece: "Button", screen: 200 },
				{ type: 'rules', items: ["Con barra de pestañas, el FAB va a la derecha y 16 arriba de la barra. Nunca al centro ni encima de la barra, y nunca a su lado.", "Arriba de la lista va extendido, con texto (\"Nuevo elemento\"). Al bajar más de 24 se pliega a 56 y al subir o llegar arriba se extiende, en 200 ms con el token de plegar: el texto se encoge y se desvanece y el botón se cierra hacia su borde derecho, sin saltos. Se oculta mientras se ve la barra de resumen.", "La lista reserva al final el alto de la barra, el FAB y 16, para que el último elemento se pueda tocar.", "Uno por pantalla, solo en pantallas cuyo trabajo principal es crear. Si la pantalla ya tiene un botón principal abajo, no lleva FAB.", "Barra y FAB quedan en nivel 2, separados: la barra lleva a lugares y el FAB actúa en esta pantalla. Una hoja abierta tapa a los dos."] },
			]
		},
		{
			id: "bottom-action",
			level: 2,
			title: "Bottom action",
			blocks: [
				{ type: 'text', text: "La única primaria de una pantalla pública, fija al pie (<code>t-actionbar</code>, <code>BottomAction</code>): primaria de bloque centrada hasta 432, con su sombra, a 24 del fondo o del área segura, en la misma línea que la barra de pestañas. La pantalla deja el último elemento de la lista 24 arriba de ella." },
				{ type: 'demo', id: "bottom-action", piece: "Button", screen: 360, caption: "Normal: lleva a su destino, también sin JavaScript." },
				{ type: 'demo', id: "bottom-action-quiet", piece: "Button", screen: 360, caption: "Quieta: a la mitad y sin sombra, pero responde; un lugar cerrado que aún deja ver lo elegido." },
				{ type: 'demo', id: "bottom-action-busy", piece: "Button", screen: 360, caption: "Esperando: no acepta otro toque y, pasados 300 ms, muestra el indicador; con menos movimiento, sin girar." },
				{ type: 'demo', id: "bottom-action-disabled", piece: "Button", screen: 360, caption: "Deshabilitada: a la mitad, sin sombra, y no responde." },
				{ type: 'text', text: "Lo que pasa por debajo se difumina y se desvanece hacia el fondo de la página mientras se desplaza, así la acción nunca se confunde con el contenido." },
				{ type: 'demo', id: "bottom-action-scroll", piece: "Button", flush: true },
				{ type: 'text', text: "Al final de la lista, el último elemento se detiene 24 arriba de ella y el desvanecido se apaga: se ve completo y nítido." },
				{ type: 'demo', id: "bottom-action-end", piece: "Button", flush: true },
				{ type: 'rules', items: ["Es la única primaria de la pantalla: ninguna otra primaria la acompaña.", "Lo que pasa por debajo lleva el desvanecido detrás: nunca pasa nítido bajo la acción.", "Nunca a 16 del fondo: quedaría más abajo que las otras barras de Telar.", "Nunca sobre una franja que llega al borde: tiñe la barra de Safari y tapa contenido."] },
			]
		},
		{
			id: "decision-pair",
			level: 2,
			title: "Decision pair",
			blocks: [
				{ type: 'text', text: "Dos respuestas que pesan lo mismo cierran una hoja o una pantalla de flujo (<code>t-decide</code>): primero la otra respuesta, como secundaria con su contorno, y al final el siguiente paso, como primaria, o destructiva si quita algo. Van lado a lado en columnas iguales, a 8, mientras cada etiqueta con 16 de cada lado cabe en media fila; si alguna no cabe, se apilan a todo el ancho con el siguiente paso arriba. Lo decide lo que dice cada botón, no el ancho de la pantalla. Una sola respuesta ocupa toda la fila." },
				{ type: 'demo', id: "decision-pair", piece: "Button" },
				{ type: 'text', text: "En una hoja de detalle, el par cierra el contenido y se desplaza con él; nada queda fijo abajo." },
				{ type: 'demo', id: "decision-pair-in-a-sheet", piece: "Button", screen: 420 },
				{ type: 'text', text: "En una pantalla de flujo, el par va en la zona de abajo, en el lugar de la acción principal." },
				{ type: 'demo', id: "decision-pair-in-a-flow", piece: "FlowScreen", flush: true },
				{ type: 'rules', items: ["Las respuestas de una decisión son una primaria, o destructiva, y una secundaria: así se ven igual lado a lado y apiladas, miden lo mismo, también su fondo al pasar o tocar, y la otra respuesta nunca se lee como una salida.", "Nunca la principal a todo el ancho y la de texto debajo del ancho de su etiqueta: se leen como dos importancias y no como dos respuestas.", "Se apilan por lo que dicen sus botones, nunca por un ancho de pantalla.", "Not this: posponer o saltar («Ahora no», «Hacerlo después») no es una respuesta del par. Va como botón de texto centrado (<code>t-btn--center</code>) debajo de una sola primaria."] },
			]
		},
		{
			id: "link",
			level: 2,
			title: "Link",
			blocks: [
				{ type: 'text', text: "Navega a otro lugar; no hace una acción. Si cambia datos, es un botón. Un solo enlace, y el contexto decide la línea: suelto (su propia línea, una fila, un pie) va en acento y la línea aparece en hover; dentro de un párrafo (<code>d-link--inline</code>) va en el color del texto con la línea al 40 % y toma el acento en hover." },
				{ type: 'demo', id: "link", piece: "Link" },
				{ type: 'text', text: "<b>Al mantenerlo presionado.</b> Si no lleva a otra dirección, es un botón. Ningún enlace abre el menú del navegador: ni un control ni un enlace a otra pantalla de la app, y tampoco una pieza con forma o un enlace de texto que sale de la app, como uno a otro sitio, a un teléfono o a un correo. Lo que el iPhone marca al mantenerlo son los renglones de su texto con sus propias esquinas, y su vista previa no es de Telar. En su lugar, lo que sale de la app abre el menú de Telar al mantenerlo con el dedo (<code>HoldMenu</code>, una sola vez en la raíz de la app): la pieza se queda presionada y junto a ella salen Abrir, Copiar enlace y Compartir; un toque fuera solo lo cierra." },
				{ type: 'demo', id: "link-held", piece: "Link", caption: "En el teléfono, mantén presionada la fila o el enlace." },
				{ type: 'text', text: "Lo que se tenga que copiar o compartir de algo que no es un enlace se ofrece con un botón. Para cambiar un enlace, <code>data-hold=\"menu\"</code> lo conserva y <code>data-hold=\"none\"</code> lo quita; en un componente es la propiedad <code>hold</code>." },
			]
		},
		{
			id: "add-button",
			level: 2,
			title: "Add button",
			blocks: [
				{ type: 'text', text: "Para agregar a una lista o a un grupo que crece: «Agregar…» como terciaria chica con el «+», debajo de lo que crece. Con <code>AddButton</code>, o con <code>t-add</code> alrededor del botón." },
				{ type: 'demo', id: "add-under-a-list", piece: "Button", caption: "Bajo una lista." },
				{ type: 'demo', id: "add-under-a-group", piece: "Button", caption: "Bajo un grupo." },
				{ type: 'rules', items: ["Va centrado en todas partes.", "No es la primaria de la pantalla: agrega, no completa la pantalla.", "Nunca una secundaria a todo el ancho para agregar: compite con la primaria.", "Nunca el «+» alineado al borde del contenido, corrido hacia fuera.", "Una etiqueta larga baja de línea y sigue centrada."] },
			]
		},
	],
	which: { head: ["Need", "Use", "Not"], rows: [["La acción que completa la pantalla", "Primary, una sola por pantalla", "Dos primarias juntas"], ["Una acción de apoyo que se ve sin competir con la principal", "Tonal", "Una segunda primaria"], ["Una salida o alternativa a la principal", "Secondary", "Primary en gris"], ["Una acción menor o repetida en una lista", "Tertiary (Text o icono sin relleno) o Small", "Primary en cada fila"], ["Quitar algo", "Text danger que abre una confirmación; Destructive dentro de ella", "Destructive suelto en la pantalla"], ["Ir a otra página", "Link", "Botón que solo navega"], ["Crear desde una lista larga", "Crear en la cabecera, a la izquierda de la pastilla", "Floating action, obsoleto"], ["La acción principal de una pantalla pública", "Bottom action, fija al pie", "Un botón propio al final del contenido"], ["Agregar a una lista o a un grupo que crece", "Add button, centrado debajo", "Una secundaria a todo el ancho"]] },
	rules: ["Una pantalla tiene una sola primaria: es su camino principal (One main path).", "La etiqueta es un verbo con lo que hace: Guardar, Crear, Eliminar. Nada de \"Aceptar\" o \"Sí\".", "Un botón nombra solo la acción cuando su título, su sección o su fila ya nombran sobre qué actúa: «Quitar» en una sección de turnos, no «Quitar turno»; «Agregar» en la página de productos, no «Agregar nuevo producto». El nombre que oye un lector de pantalla sí dice sobre qué actúa (<code>aria-label=\"Quitar turno de la mañana\"</code>). Un botón que queda solo, lejos de lo que nombra, sí lo dice en pantalla.", "Al borde de un bloque, lo que se alinea con el borde es la caja del botón, la que pinta al presionarlo o al pasar el puntero, nunca su letra o su ícono: su fondo nunca se sale del bloque. Sí: «Quitar» con su caja en el borde del campo y su letra adentro. No: la letra en el borde y el fondo afuera.", "Dos botones juntos como respuestas de una decisión son el par de decisiones: una secundaria y una primaria, la primaria a la derecha y arriba cuando se apilan.", "Un botón desactivado explica por qué cerca de él; si no se puede explicar, mejor no mostrarlo.", "El botón flotante, obsoleto desde v0.11.0, es el único botón con sombra fuera de una barra: sube porque tapa la lista.", "Un enlace dentro de texto corrido siempre lleva su línea: el acento no llega a 3:1 contra el texto en ningún acento y modo (WCAG 1.4.1). Suelto la omite porque su posición ya dice que es un enlace."]
};
