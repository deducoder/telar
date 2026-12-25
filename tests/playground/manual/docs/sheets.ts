import type { Docs } from './types';

/** The page of the board 05b Sheets: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "sheet",
			level: 2,
			title: "Sheet",
			components: ["Sheet"],
			blocks: [
				{ type: 'text', text: "Nivel 3: el velo apaga lo de abajo y la hoja sube sin sombra. Tiene tres zonas: cabecera (<code>header</code>), contenido y pie (<code>footer</code>)." },
				{ type: 'text', text: "La hoja es del teléfono: en tableta y computadora la tarea va en un <code>Dialog</code>. La forma centrada que toma <code>Sheet</code> en una ventana ancha se quita en la v0.16.0. Mientras tanto funciona igual." },
				{ type: 'text', text: "Sin <code>header</code>, Telar dibuja una cabecera con cerrar a la izquierda y el título al centro. El check a la derecha (<code>doneLabel</code>), <code>headAction</code>, <code>subtitle</code> y la pregunta de <code>dirty</code> se quitan en la v0.16.0. Mientras tanto funcionan igual." },
				{ type: 'rules', items: [
					"<b>El producto llena las zonas.</b> Telar pone cómo sube, se arrastra, se desplaza y se cierra; lo que va en cada zona lo pone el producto.",
					"<b>Cabecera y pie, a la vista.</b> La cabecera y el pie siguen a la vista, y la zona que no se escribe no deja su espacio."
				] },
				{ type: 'demo', id: "sheet", piece: "Sheet", drawn: 448 },
			]
		},
		{
			id: "task",
			level: 2,
			title: "Task",
			blocks: [
				{ type: 'text', text: "Una tarea con campos, en el teléfono. El formulario es del producto y va en el contenido; el botón que guarda va en el pie y lo nombra con <code>form</code>. Enter en un campo de una línea también lo envía. El teclado del teléfono tapa el pie; al cerrarlo, el pie vuelve a verse." },
				{ type: 'demo', id: "sheet-task", piece: "Sheet", drawn: 576, caption: "Cambia el nombre y cierra: el ejemplo pregunta con un diálogo antes de perder lo escrito. Arrástrala también desde su cabecera." },
				{ type: 'text', text: "Antes de que la persona cierre con Escape, tocando fuera o arrastrando, <code>beforeclose</code> le dice al producto cuál de las tres fue; si responde <code>false</code>, la hoja sigue abierta con lo escrito." },
				{ type: 'text', text: "Mientras no hay nada que guardar, el botón está deshabilitado: ni al tocarlo ni con Enter se envía nada, y cerrar la hoja funciona como siempre. Al cambiar algo, el botón vuelve." },
				{ type: 'demo', id: "nothing-to-save", piece: "Sheet", drawn: 448 },
				{ type: 'text', text: "Una hoja que guarda es un formulario nativo completo. Con <code>action</code> y <code>method=\"post\"</code> envía todo lo escrito y la foto (<code>Upload</code> con <code>name</code>) en un solo envío, también sin JavaScript." },
				{ type: 'rules', items: [
					"<b>Un solo formulario.</b> Con JavaScript, el producto mejora ese mismo envío con <code>onsubmit</code> y lee el mismo formulario, sin un segundo botón ni marcadores propios."
				] },
				{ type: 'states', id: "save-photo-states", piece: "Sheet", drawn: 680, states: [
					{ id: "save-photo", name: "Lista", text: "Lista para guardar: el nombre y la foto van en el mismo envío." },
					{ id: "save-photo-busy", name: "Guardando", text: "Mientras guarda, el producto pasa <code>busy</code> al botón y a la hoja: el botón muestra que guarda y no envía una segunda vez, y la hoja no se cierra con Escape, tocando fuera ni arrastrando." },
					{ id: "save-photo-rejected", name: "Rechazada", text: "Si el servidor rechaza el envío, la hoja se queda abierta, el error va bajo su campo y el producto regresa el foco a él. El botón responde otra vez." },
				] },
			]
		},
		{
			id: "list-of-actions",
			level: 2,
			title: "List of actions",
			blocks: [
				{ type: 'text', text: "Lo que se puede hacer con un elemento, en el teléfono. Cada acción es una fila del producto en el contenido; Eliminar va aparte, en el pie." },
				{ type: 'demo', id: "sheet-actions", piece: "Sheet", drawn: 448 },
			]
		},
		{
			id: "detail",
			level: 2,
			title: "Detail",
			blocks: [
				{ type: 'text', text: "Una hoja de consulta no tiene nada que guardar y no lleva pie. En su cabecera puede ir una acción sobre lo que muestra, como Compartir." },
				{ type: 'demo', id: "head-action", piece: "Sheet", drawn: 448 },
			]
		},
		{
			id: "sheet-states",
			level: 2,
			title: "Sheet states",
			blocks: [
				{ type: 'text', text: "Una hoja tiene tres estados y nunca abre otra hoja encima. Si necesita más espacio, sube; si necesita otra pantalla, abre una sección dentro de sí misma." },
			]
		},
		{
			id: "1-medium",
			level: 3,
			title: "1 · Medium",
			blocks: [
				{ type: 'text', text: "Una hoja tiene dos alturas: dos tercios de la pantalla y completa (<code>size</code> <code>half</code> o <code>full</code>)." },
				{ type: 'rules', items: [
					"<b>El contenido decide la altura.</b> Se elige por cuánto contenido lleva: lo corto abre a dos tercios aunque quede espacio, y un formulario largo abre a altura completa.",
					"<b>El contexto sigue a la vista.</b> A dos tercios se sigue viendo la pantalla de abajo, que es el contexto.",
					"<b>Completa si falta alto.</b> En una pantalla baja, como un teléfono de lado, la hoja con <code>header</code> o <code>footer</code> se abre completa, para dejarle lugar al contenido."
				] },
				{ type: 'demo', id: "1-medium", piece: "Sheet", screen: 600 },
			]
		},
		{
			id: "2-expanded",
			level: 3,
			title: "2 · Expanded",
			blocks: [
				{ type: 'text', text: "Al jalar hacia arriba el indicador o la cabecera, la hoja sube hasta dejar 24 arriba." },
				{ type: 'rules', items: [
					"<b>La misma hoja, más alta.</b> No cambia de nivel ni de esquina.",
					"<b>Cabecera y pie, fijos.</b> La cabecera y el pie siguen a la vista.",
					"<b>Desplazar no la sube.</b> Desplazar el contenido no la extiende: a media altura, el contenido se recorre hasta su final y la pantalla de abajo se sigue viendo.",
					"<b>El teclado sí la sube.</b> Tocar un campo que abre el teclado también la extiende, para que lo escrito tenga espacio.",
					"<b>Después, como estaba.</b> Al salir del campo recupera la altura que tenía, salvo que la persona la haya cambiado con el indicador o la cabecera mientras escribía: entonces se queda en esa."
				] },
				{ type: 'demo', id: "2-expanded", piece: "Sheet", screen: 600 },
			]
		},
		{
			id: "3-section",
			level: 3,
			title: "3 · Section",
			blocks: [
				{ type: 'text', text: "Una sección no abre otra hoja ni desliza una sobre otra: es la misma hoja, en el mismo lugar y con la misma altura en el teléfono (en escritorio el panel sigue a su contenido, como siempre), y solo cambian la cabecera, el contenido y el pie." },
				{ type: 'rules', items: [
					"<b>La X pasa a ser flecha.</b> Con ella se regresa; el título dice la sección y el subtítulo dice de dónde viene.",
					"<b>La misma altura.</b> Una sección conserva la altura de su hoja, salvo que la persona la cambie: entonces se queda como la dejó (el <code>size</code> de la sección se ignora).",
					"<b>La hoja espera como estaba.</b> La hoja conserva lo que tenía escrito y su desplazamiento mientras la sección se muestra.",
					"<b>Listo regresa, Guardar termina.</b> En la cabecera que dibuja Telar, el check de la sección, Listo, vuelve a la hoja con lo elegido, y el de la hoja, Guardar, guarda todo."
				] },
				{ type: 'demo', id: "3-section", piece: "Sheet", screen: 600 },
			]
		},
		{
			id: "delete-from-a-sheet",
			level: 3,
			title: "Delete from a sheet",
			blocks: [
				{ type: 'text', text: "Eliminar es lo último del contenido de la hoja: un <code>Button</code> de texto en rojo, a todo el ancho y 24 debajo de lo de arriba." },
				{ type: 'rules', items: [
					"<b>Nunca al primer toque.</b> Eliminar siempre pide confirmar.",
					"<b>No se queda a la vista.</b> Va al final del contenido y se desplaza con él."
				] },
				{ type: 'states', id: "delete-states", piece: "Sheet", drawn: 448, states: [
					{ id: "delete", name: "Se puede", text: "Toca Eliminar para ver su confirmación." },
					{ id: "delete-disabled", name: "No se puede", text: "Si no se puede eliminar, el botón lleva <code>disabled</code> y su razón en <code>disabledReason</code>: queda a la mitad, no responde y debajo dice por qué." },
				] },
				{ type: 'text', text: "La confirmación es un <code>Dialog</code> escrito junto a su botón, y se abre sobre la hoja: Cancelar y Eliminar del mismo ancho, como todo par de decisiones." },
				{ type: 'rules', items: [
					"<b>Cancelar no cambia nada.</b> Cancelar regresa a la hoja como estaba; Eliminar elimina, también en una página sin JavaScript cuando el diálogo lleva <code>formaction</code>."
				] },
				{ type: 'demo', id: "delete-confirm", piece: "Sheet", flush: true },
			]
		},
		{
			id: "movement",
			level: 3,
			title: "Movement",
			blocks: [
				{ type: 'table', head: ["Change", "Movement", "Duration"], rows: [["Abrir", "Sube desde abajo; el velo aparece", "slide 400, ease-out"], ["Medium a Expanded", "Crece hacia arriba siguiendo el dedo", "sigue el gesto; al soltar, 400 ease-out"], ["Entrar a una sección", "La hoja no se mueve, tampoco el velo ni la altura: primero sale lo que había y después entra lo nuevo, con un tramo de 16 desde la derecha", "sale en fast 150; entra en base 200"], ["Regresar", "Lo mismo, al revés", "sale en fast 150; entra en base 200"], ["Cerrar", "Baja; el velo se va", "base 200, ease-fold"], ["Menos movimiento", "Todo cambia con un fundido", "fast 150"]] },
			]
		},
		{
			id: "sheet-rules",
			level: 3,
			title: "Sheet rules",
			blocks: [
				{ type: 'rules', items: [
					"<b>Salir, paso a paso.</b> La flecha (o la X) y Escape: en la hoja cierran, en una sección regresan un paso.",
					"<b>El velo cierra toda la hoja.</b> Tocar el velo cierra la hoja completa desde cualquier sección, como jalarla hacia abajo. Si ella o una sección tienen cambios sin guardar, el producto pregunta antes (<code>beforeclose</code>). Mientras guarda, la hoja no cierra.",
					"<b>Jalar cierra, no regresa.</b> Jalar la hoja hacia abajo a media altura la cierra desde cualquier sección: el gesto oculta, no regresa. Si ella o una sección tienen cambios sin guardar, el producto pregunta antes (<code>beforeclose</code>).",
					"<b>Desde completa, primero baja.</b> A altura completa, jalarla hacia abajo la baja a media altura, y al regresar a la pantalla anterior conserva esa altura.",
					"<b>Regresar no borra nada.</b> Regresar de una sección conserva lo que se eligió o escribió, y la altura a la que quedó la hoja.",
					"<b>Nada se pierde sin avisar.</b> Si hay cambios sin guardar, el producto pregunta con un <code>Dialog</code> antes de cerrar la hoja (<code>beforeclose</code>).",
					"<b>De vuelta a lo escrito.</b> Con <code>beforeclose</code>, al cerrar el <code>Dialog</code> el foco regresa a donde estaba. En la pregunta propia de la hoja (<code>dirty</code>), que se quita en la v0.16.0, Seguir editando regresa al último campo de texto en el que se escribió, en la pantalla más cercana con cambios sin guardar (la visible primero), y le da el foco; en la pantalla visible el teléfono abre el teclado ahí. Si la pantalla más cercana con cambios no tiene un campo de texto escrito, la hoja se queda como estaba.",
					"<b>Tres niveles como tope.</b> Una sección puede abrir otra, hasta tres de profundidad; al regresar de una se ve la anterior. Si hace falta más, el flujo es una pantalla, no una hoja.",
					"<b>El producto decide las acciones.</b> Con <code>header</code> y <code>footer</code>, el producto decide qué acciones lleva la hoja y dónde van: la que la termina va en la cabecera o en el pie.",
					"<b>El check cambia de nombre.</b> En la cabecera que dibuja Telar, hasta la v0.16.0, la acción que termina la hoja es el check, y su nombre cambia con el estado: Guardar en la hoja, Listo en la sección. Siempre una sola. A la derecha de la cabecera de una sección solo está el check o la acción de la propia sección, nunca los de la hoja.",
					"<b>Guardar espera un cambio.</b> Mientras no hay nada que guardar, el botón que guarda está deshabilitado.",
					"<b>Un botón, no un menú.</b> A la derecha de la cabecera que dibuja Telar va a lo más un botón, nunca un menú: las demás acciones del elemento están en el menú de su fila.",
					"<b>En consulta, una sola acción.</b> Una hoja de consulta, sin check, puede llevar a la derecha de la cabecera una sola acción sobre lo que muestra. En la que dibuja Telar, si lleva check, ahí solo está el check.",
					"<b>Eliminar, lejos del check.</b> En la cabecera que dibuja Telar, nunca un botón destructivo junto al check. Eliminar está en el menú de la fila y, si el elemento tiene hoja de edición, también al final de ella. En los dos lugares se confirma con el mismo diálogo.",
					"<b>Los switches ya aplican.</b> Una hoja que solo tiene switches no lleva check: cada switch aplica al tocarlo y la hoja se cierra con la X.",
					"<b>Nunca una encima de otra.</b> Dentro de una hoja no se abre una hoja de acciones: sería una hoja sobre otra.",
					"<b>Un corte limpio.</b> La cabecera de la hoja corta recto y sin línea divisora: es la misma superficie, y el contenido desaparece debajo de ella sin desenfoque ni degradado.",
					"<b>Se toma de arriba.</b> El indicador y la cabecera arrastran la hoja siempre; el cuerpo, solo cuando está arriba de su desplazamiento.",
					"<b>Nada se mueve detrás.</b> Mientras hay una capa abierta, la página de atrás queda quieta, también en el iPhone y con el teclado abierto: arrastrar sobre el velo o la cabeza no la mueve y el contenido de la hoja se desplaza solo dentro de ella. Al cerrar la última capa, la página queda donde estaba.",
					"<b>En computadora, un diálogo.</b> En computadora, hasta la v0.16.0, la hoja es un panel centrado de 560 de ancho; los estados y las secciones funcionan igual, sin el indicador. En su lugar va un <code>Dialog</code>."
				] },
			]
		},
	],
};
