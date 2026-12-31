import type { Docs } from './types';

/** The page of Sheet: what rises over the screen of a phone for one short step, what goes in its zones and how it opens, saves, deletes and closes. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Sheet"],
			blocks: [
				{ type: 'text', text: "Nivel 3: el velo apaga lo de abajo y la hoja sube sin sombra. Tiene tres zonas: cabecera (<code>header</code>), contenido y pie (<code>footer</code>)." },
				{ type: 'text', text: "La hoja es del teléfono: en tableta y computadora la tarea va en un <code>Dialog</code>. El detalle de un elemento va en un <code>Dialog</code> en tableta y en un <code>SidePanel</code> en computadora." },
				{ type: 'try', id: "try-sheet", piece: "Sheet" },
				{ type: 'text', text: "Sin <code>header</code>, Telar dibuja una cabecera con cerrar a la izquierda y el título al centro. El botón que termina la tarea lo pone el producto en el pie." },
				{ type: 'rules', items: [
					"<b>El producto llena las zonas.</b> Telar pone cómo sube, se arrastra, se desplaza y se cierra; lo que va en cada zona lo pone el producto.",
					"<b>Cabecera y pie, a la vista.</b> La cabecera y el pie siguen a la vista, y la zona que no se escribe no deja su espacio."
				] },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que una hoja lleva en un producto, con otras piezas en sus zonas." }]
		},
		{
			id: "task",
			level: 3,
			title: "Task",
			blocks: [
				{ type: 'text', text: "Una tarea con campos. Cambia el nombre y cierra: el ejemplo pregunta con un diálogo antes de perder lo escrito. Arrástrala también desde su cabecera." },
				{ type: 'demo', id: "sheet-task", piece: "Sheet", drawn: 580 },
			]
		},
		{
			id: "nothing-to-save",
			level: 3,
			title: "Nothing to save",
			blocks: [
				{ type: 'text', text: "Mientras no hay nada que guardar, el botón está apagado: ni al tocarlo ni con Enter se envía nada, y cerrar la hoja funciona como siempre. Al cambiar algo, el botón vuelve." },
				{ type: 'demo', id: "nothing-to-save", piece: "Sheet", drawn: 448 },
			]
		},
		{
			id: "save-a-photo",
			level: 3,
			title: "Save a photo",
			blocks: [
				{ type: 'text', text: "El nombre y la foto van en el mismo envío." },
				{ type: 'demo', id: "save-photo", piece: "Sheet", drawn: 712 },
			]
		},
		{
			id: "list-of-actions",
			level: 3,
			title: "List of actions",
			blocks: [
				{ type: 'text', text: "Lo que se puede hacer con un elemento, en el teléfono. Cada acción es una fila del producto en el contenido; Eliminar va aparte, en el pie." },
				{ type: 'demo', id: "sheet-actions", piece: "Sheet", drawn: 448 },
			]
		},
		{
			id: "detail",
			level: 3,
			title: "Detail",
			blocks: [
				{ type: 'text', text: "Una hoja de consulta no tiene nada que guardar y no lleva pie. En su cabecera puede ir una acción sobre lo que muestra, como Compartir." },
				{ type: 'demo', id: "head-action", piece: "Sheet", drawn: 448 },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Una hoja nunca abre otra hoja encima. Si necesita más espacio, sube; si necesita otra pantalla, abre una sección dentro de sí misma." },
				{ type: 'states', id: "sheet-states", piece: "Sheet", drawn: 712, states: [
					{ id: "medium", name: "Media", text: "Dos tercios de la pantalla: se sigue viendo lo de abajo." },
					{ id: "expanded", name: "Completa", text: "Sube hasta dejar 24 arriba." },
					{ id: "section", name: "Sección", text: "La misma hoja con otra cabecera, otro contenido y otro pie; la X pasa a ser flecha." },
					{ id: "save-photo-busy", name: "Guardando", text: "Mientras guarda, el producto pasa <code>busy</code> al botón y a la hoja: el botón muestra que guarda y no envía una segunda vez, y la hoja no se cierra con Escape, tocando fuera ni arrastrando." },
					{ id: "save-photo-rejected", name: "Rechazada", text: "Si el servidor rechaza el envío, la hoja se queda abierta, el error va bajo su campo y el producto regresa el foco a él. El botón responde otra vez." },
				] },
			]
		},
		{
			id: "medium",
			level: 3,
			title: "Medium",
			blocks: [
				{ type: 'text', text: "Una hoja tiene dos alturas: dos tercios de la pantalla y completa (<code>size</code> <code>half</code> o <code>full</code>)." },
				{ type: 'rules', items: [
					"<b>El contenido decide la altura.</b> Se elige por cuánto contenido lleva: lo corto abre a dos tercios aunque quede espacio, y un formulario largo abre a altura completa.",
					"<b>El contexto sigue a la vista.</b> A dos tercios se sigue viendo la pantalla de abajo, que es el contexto.",
					"<b>Completa si falta alto.</b> En una pantalla baja, como un teléfono de lado, la hoja con <code>header</code> o <code>footer</code> se abre completa, para dejarle lugar al contenido."
				] },
			]
		},
		{
			id: "expanded",
			level: 3,
			title: "Expanded",
			blocks: [
				{ type: 'text', text: "Al jalar hacia arriba el indicador o la cabecera, la hoja sube hasta dejar 24 arriba." },
				{ type: 'rules', items: [
					"<b>La misma hoja, más alta.</b> No cambia de nivel ni de esquina.",
					"<b>Cabecera y pie, fijos.</b> La cabecera y el pie siguen a la vista.",
					"<b>Desplazar no la sube.</b> Desplazar el contenido no la extiende: a media altura, el contenido se recorre hasta su final y la pantalla de abajo se sigue viendo.",
					"<b>El teclado sí la sube.</b> Tocar un campo que abre el teclado también la extiende, para que lo escrito tenga espacio.",
					"<b>Después, como estaba.</b> Al salir del campo recupera la altura que tenía, salvo que la persona la haya cambiado con el indicador o la cabecera mientras escribía: entonces se queda en esa."
				] },
			]
		},
		{
			id: "section",
			level: 3,
			title: "Section",
			blocks: [
				{ type: 'text', text: "Una sección no abre otra hoja ni desliza una sobre otra: es la misma hoja, en el mismo lugar y con la misma altura, y solo cambian la cabecera, el contenido y el pie." },
				{ type: 'rules', items: [
					"<b>La X pasa a ser flecha.</b> Con ella se regresa, y el título dice la sección. Para decir también de dónde viene, escribe tu cabecera (<code>header</code>).",
					"<b>La misma altura.</b> Una sección conserva la altura de su hoja, salvo que la persona la cambie: entonces se queda como la dejó (el <code>size</code> de la sección se ignora).",
					"<b>La hoja espera como estaba.</b> La hoja conserva lo que tenía escrito y su desplazamiento mientras la sección se muestra.",
					"<b>Listo regresa, Guardar termina.</b> El botón de la sección, Listo, vuelve a la hoja con lo elegido, y el de la hoja, Guardar, guarda todo."
				] },
			]
		},
		{
			id: "save-from-a-sheet",
			level: 2,
			title: "Save from a sheet",
			blocks: [
				{ type: 'text', text: "El formulario es del producto y va en el contenido; el botón que guarda va en el pie y lo nombra con <code>form</code>. Enter en un campo de una línea también lo envía. El teclado del teléfono tapa el pie; al cerrarlo, el pie vuelve a verse." },
				{ type: 'text', text: "Antes de que la persona cierre con Escape, tocando fuera o arrastrando, <code>beforeclose</code> le dice al producto cuál de las tres fue; si responde <code>false</code>, la hoja sigue abierta con lo escrito." },
				{ type: 'text', text: "Una hoja que guarda es un formulario nativo completo. Con <code>action</code> y <code>method=\"post\"</code> envía todo lo escrito y la foto (<code>FileUpload</code> con <code>name</code>) en un solo envío, también sin JavaScript." },
				{ type: 'rules', items: [
					"<b>Un solo formulario.</b> Con JavaScript, el producto mejora ese mismo envío con <code>onsubmit</code> y lee el mismo formulario, sin un segundo botón ni marcadores propios."
				] },
			]
		},
		{
			id: "delete-from-a-sheet",
			level: 2,
			title: "Delete from a sheet",
			blocks: [
				{ type: 'text', text: "Eliminar es lo último del contenido de la hoja: un <code>Button</code> de texto en rojo, a todo el ancho y 24 debajo de lo de arriba." },
				{ type: 'rules', items: [
					"<b>Nunca al primer toque.</b> Eliminar siempre pide confirmar.",
					"<b>No se queda a la vista.</b> Va al final del contenido y se desplaza con él."
				] },
				{ type: 'states', id: "delete-states", piece: "Sheet", drawn: [520, 552], states: [
					{ id: "delete", name: "Se puede", text: "Toca Eliminar para ver su confirmación." },
					{ id: "delete-confirm", name: "Pregunta", text: "La confirmación es un <code>Dialog</code> escrito después de la hoja, y se abre sobre ella: Cancelar y Eliminar del mismo ancho, como todo par de decisiones." },
					{ id: "delete-disabled", name: "No se puede", text: "Si no se puede eliminar, el botón lleva <code>disabled</code> y su razón en <code>disabledReason</code>: queda a la mitad, no responde y debajo dice por qué." },
				] },
				{ type: 'rules', items: [
					"<b>Cancelar no cambia nada.</b> Cancelar regresa a la hoja como estaba; Eliminar elimina.",
					"<b>También sin JavaScript.</b> En una página sin JavaScript, la pregunta es un popover con la clase <code>t-dialog</code>, y su botón envía con <code>formaction</code>."
				] },
			]
		},
		{
			id: "movement",
			level: 2,
			title: "Movement",
			blocks: [
				{ type: 'table', head: ["Change", "Movement", "Duration"], rows: [["Abrir", "Sube desde abajo; el velo aparece", "slide 400, ease-out"], ["Medium a Expanded", "Crece hacia arriba siguiendo el dedo", "sigue el gesto; al soltar, 400 ease-out"], ["Entrar a una sección", "La hoja no se mueve, tampoco el velo ni la altura: primero sale lo que había y después entra lo nuevo, con un tramo de 16 desde la derecha", "sale en fast 150; entra en base 200"], ["Regresar", "Lo mismo, al revés", "sale en fast 150; entra en base 200"], ["Cerrar", "Baja; el velo se va", "base 200, ease-fold"], ["Menos movimiento", "Todo cambia con un fundido", "fast 150"]] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Una tarea corta con campos, en el teléfono", "Sheet"], ["Una tarea corta con campos, en tableta y computadora", "Dialog"], ["Una lista de acciones sobre un elemento, en el teléfono", "Sheet"], ["Una lista de acciones sobre un elemento, en computadora", "Menu"], ["El detalle de un elemento, en el teléfono", "Sheet"], ["El detalle de un elemento, en tableta", "Dialog"], ["El detalle de un elemento, en computadora", "Side panel"], ["Confirmar una pérdida o una decisión que no se deshace", "Dialog"]] },
	rules: [
		"<b>Salir, paso a paso.</b> La flecha (o la X) y Escape: en la hoja cierran, en una sección regresan un paso.",
		"<b>El velo cierra toda la hoja.</b> Tocar el velo cierra la hoja completa desde cualquier sección, como jalarla hacia abajo. Si ella o una sección tienen cambios sin guardar, el producto pregunta antes (<code>beforeclose</code>). Mientras guarda, la hoja no cierra.",
		"<b>Jalar cierra, no regresa.</b> Jalar la hoja hacia abajo a media altura la cierra desde cualquier sección: el gesto oculta, no regresa. Si ella o una sección tienen cambios sin guardar, el producto pregunta antes (<code>beforeclose</code>).",
		"<b>Desde completa, primero baja.</b> A altura completa, jalarla hacia abajo la baja a media altura, y al regresar a la pantalla anterior conserva esa altura.",
		"<b>Regresar no borra nada.</b> Regresar de una sección conserva lo que se eligió o escribió, y la altura a la que quedó la hoja.",
		"<b>Nada se pierde sin avisar.</b> Si hay cambios sin guardar, el producto pregunta con un <code>Dialog</code> antes de cerrar la hoja (<code>beforeclose</code>).",
		"<b>De vuelta a lo escrito.</b> Con <code>beforeclose</code>, al cerrar el <code>Dialog</code> el foco regresa a donde estaba.",
		"<b>Tres niveles como tope.</b> Una sección puede abrir otra, hasta tres de profundidad; al regresar de una se ve la anterior. Si hace falta más, el flujo es una pantalla, no una hoja.",
		"<b>El producto decide las acciones.</b> Con <code>header</code> y <code>footer</code>, el producto decide qué acciones lleva la hoja y dónde van: la que la termina va en la cabecera o en el pie.",
		"<b>El botón cambia de nombre.</b> La acción que termina cambia de nombre con el estado: Guardar en la hoja, Listo en la sección. Siempre una sola, y en una sección solo está la suya, nunca la de la hoja.",
		"<b>Guardar espera un cambio.</b> Mientras no hay nada que guardar, el botón que guarda está apagado.",
		"<b>Lo demás, en su fila.</b> La cabecera de una hoja no lleva menú: las demás acciones del elemento están en el menú de su fila.",
		"<b>En consulta, una sola acción.</b> Una hoja de consulta puede llevar en su cabecera una sola acción sobre lo que muestra.",
		"<b>Eliminar, lejos de Guardar.</b> Nunca un botón destructivo junto al que guarda. Eliminar está en el menú de la fila y, si el elemento tiene hoja de edición, también al final de ella. En los dos lugares se confirma con el mismo diálogo.",
		"<b>Los switches ya aplican.</b> Una hoja que solo tiene switches no lleva botón de guardar: cada switch aplica al tocarlo y la hoja se cierra con la X.",
		"<b>Nunca una encima de otra.</b> Dentro de una hoja no se abre una hoja de acciones: sería una hoja sobre otra.",
		"<b>Un corte limpio.</b> La cabecera de la hoja corta recto y sin línea divisora: es la misma superficie, y el contenido desaparece debajo de ella sin desenfoque ni degradado.",
		"<b>Se toma de arriba.</b> El indicador y la cabecera arrastran la hoja siempre; el cuerpo, solo cuando está arriba de su desplazamiento.",
		"<b>Nada se mueve detrás.</b> Mientras hay una capa abierta, la página de atrás queda quieta, también en el iPhone y con el teclado abierto: arrastrar sobre el velo o la cabeza no la mueve y el contenido de la hoja se desplaza solo dentro de ella. Al cerrar la última capa, la página queda donde estaba.",
		"<b>Cada tamaño, su pieza.</b> En tableta y en computadora la misma tarea va en un <code>Dialog</code>, y el producto elige cuál abre: <code>Sheet</code> no cambia con el ancho de la ventana."
	]
};
