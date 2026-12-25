import type { Docs } from './types';

/** The page of the board 05b Sheets: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import Sheet from 'telar/components/Sheet.svelte';",
	sections: [
		{
			id: "sheet",
			level: 2,
			title: "Sheet",
			blocks: [
				{ type: 'text', text: "Nivel 3: el velo apaga lo de abajo y la hoja sube sin sombra. Tiene tres zonas: cabecera (<code>header</code>), contenido y pie (<code>footer</code>). Telar pone cómo sube, se arrastra, se desplaza y se cierra; lo que va en cada zona lo pone el producto. La cabecera y el pie siguen a la vista, y la zona que no se escribe no deja su espacio." },
				{ type: 'text', text: "La hoja es del teléfono: en tableta y computadora la tarea va en un <code>Dialog</code>. La forma centrada que toma <code>Sheet</code> en una ventana ancha se quita en la v0.16.0. Mientras tanto funciona igual." },
				{ type: 'text', text: "Sin <code>header</code>, Telar dibuja una cabecera con cerrar a la izquierda y el título al centro. El check a la derecha (<code>doneLabel</code>), <code>headAction</code>, <code>subtitle</code> y la pregunta de <code>dirty</code> se quitan en la v0.16.0. Mientras tanto funcionan igual." },
				{ type: 'demo', id: "sheet", piece: "Sheet" },
			]
		},
		{
			id: "task",
			level: 2,
			title: "Task",
			blocks: [
				{ type: 'text', text: "Una tarea con campos, en el teléfono. El formulario es del producto y va en el contenido; el botón que guarda va en el pie y lo nombra con <code>form</code>. Enter en un campo de una línea también lo envía. El teclado del teléfono tapa el pie; al cerrarlo, el pie vuelve a verse." },
				{ type: 'demo', id: "sheet-task", piece: "Sheet", caption: "Cambia el nombre y cierra: la hoja pregunta antes de perder lo escrito. Arrástrala también desde su cabecera." },
				{ type: 'text', text: "Antes de que la persona cierre con Escape, tocando fuera o arrastrando, <code>beforeclose</code> le dice al producto cuál de las tres fue; si responde <code>false</code>, la hoja sigue abierta con lo escrito." },
				{ type: 'text', text: "Mientras no hay nada que guardar, el botón está deshabilitado: ni al tocarlo ni con Enter se envía nada, y cerrar la hoja funciona como siempre. Al cambiar algo, el botón vuelve." },
				{ type: 'demo', id: "nothing-to-save", piece: "Sheet" },
				{ type: 'text', text: "Una hoja que guarda es un formulario nativo completo. Con <code>action</code> y <code>method=\"post\"</code> envía todo lo escrito y la foto (<code>Upload</code> con <code>name</code>) en un solo envío, también sin JavaScript. Con JavaScript, el producto mejora ese mismo envío con <code>onsubmit</code> y lee el mismo formulario, sin un segundo botón ni marcadores propios." },
				{ type: 'demo', id: "save-photo", piece: "Sheet" },
				{ type: 'text', text: "Mientras guarda, el producto pasa <code>busy</code> al botón y a la hoja: el botón muestra que guarda y no envía una segunda vez, y la hoja no se cierra con Escape, tocando fuera ni arrastrando." },
				{ type: 'demo', id: "save-photo-busy", piece: "Sheet" },
				{ type: 'text', text: "Si el servidor rechaza el envío, la hoja se queda abierta, el error va bajo su campo y el producto regresa el foco a él. El botón responde otra vez." },
				{ type: 'demo', id: "save-photo-rejected", piece: "Sheet" },
			]
		},
		{
			id: "list-of-actions",
			level: 2,
			title: "List of actions",
			blocks: [
				{ type: 'text', text: "Lo que se puede hacer con un elemento, en el teléfono. Cada acción es una fila del producto en el contenido; Eliminar va aparte, en el pie." },
				{ type: 'demo', id: "sheet-actions", piece: "Sheet" },
			]
		},
		{
			id: "detail",
			level: 2,
			title: "Detail",
			blocks: [
				{ type: 'text', text: "Una hoja de consulta no tiene nada que guardar y no lleva pie. En su cabecera puede ir una acción sobre lo que muestra, como Compartir." },
				{ type: 'demo', id: "head-action", piece: "Sheet" },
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
				{ type: 'text', text: "Una hoja tiene dos alturas: dos tercios de la pantalla y completa (<code>size</code> <code>half</code> o <code>full</code>). Se elige por cuánto contenido lleva: lo corto abre a dos tercios aunque quede espacio, y un formulario largo abre a altura completa. A dos tercios se sigue viendo la pantalla de abajo, que es el contexto. En una pantalla baja, como un teléfono de lado, la hoja con <code>header</code> o <code>footer</code> se abre completa, para dejarle lugar al contenido." },
				{ type: 'demo', id: "1-medium", piece: "Sheet", screen: 600 },
			]
		},
		{
			id: "2-expanded",
			level: 3,
			title: "2 · Expanded",
			blocks: [
				{ type: 'text', text: "Al jalar hacia arriba el indicador o la cabecera, la hoja sube hasta dejar 24 arriba. No cambia de nivel ni de esquina: es la misma hoja, más alta. La cabecera y el pie siguen a la vista. Desplazar el contenido no la extiende: a media altura, el contenido se recorre hasta su final y la pantalla de abajo se sigue viendo. Tocar un campo que abre el teclado también la extiende, para que lo escrito tenga espacio. Al salir del campo recupera la altura que tenía, salvo que la persona la haya cambiado con el indicador o la cabecera mientras escribía: entonces se queda en esa." },
				{ type: 'demo', id: "2-expanded", piece: "Sheet", screen: 600 },
			]
		},
		{
			id: "3-section",
			level: 3,
			title: "3 · Section",
			blocks: [
				{ type: 'text', text: "Una sección no abre otra hoja ni desliza una sobre otra: es la misma hoja, en el mismo lugar y con la misma altura en el teléfono (en escritorio el panel sigue a su contenido, como siempre), y solo cambian la cabecera, el contenido y el pie. La X pasa a ser flecha de regresar, el título dice la sección y el subtítulo dice de dónde viene. Una sección conserva la altura de su hoja, salvo que la persona la cambie: entonces se queda como la dejó (el `size` de la sección se ignora). La hoja conserva lo que tenía escrito y su desplazamiento mientras la sección se muestra. En la cabecera que dibuja Telar, el check de la sección, Listo, vuelve a la hoja con lo elegido, y el de la hoja, Guardar, guarda todo." },
				{ type: 'demo', id: "3-section", piece: "Sheet", screen: 600 },
			]
		},
		{
			id: "a-row-opens-a-sheet",
			level: 3,
			title: "A row opens a sheet",
			blocks: [
				{ type: 'text', text: "Una fila siempre abre una hoja, nunca una página: la página es un lugar principal, y lo que se abre desde una fila es una tarea sobre ese lugar. Lo que sigue dentro de la hoja son secciones, hasta tres niveles debajo de la hoja, con una confirmación encima si hace falta. Una hoja puede tener su propia dirección y abrirse desde varios lugares sin dejar de ser hoja." },
				{ type: 'text', text: "Una cuarta sección no se abre: las tres siguen como estaban. Lo que abre su propia sección, como recortar una foto o una lista de más de seis opciones, va en la hoja o, a lo más, en su segunda sección." },
				{ type: 'text', text: "Un ejemplo con dos secciones: unos ajustes, una lista dentro de ellos y un elemento de esa lista. Todas las pantallas tienen la altura de la hoja." },
				{ type: 'demo', id: "three-levels-settings", piece: "Sheet", screen: 600, caption: "La hoja: los ajustes, con su X." },
				{ type: 'demo', id: "three-levels-list", piece: "Sheet", screen: 600, caption: "Primer nivel: la lista de avisos, con su flecha; el subtítulo dice de dónde viene." },
				{ type: 'demo', id: "three-levels-item", piece: "Sheet", screen: 600, caption: "Segundo nivel: un aviso de esa lista." },
			]
		},
		{
			id: "4-options-live-in-the-row",
			level: 3,
			title: "4 · Options live in the row",
			blocks: [
				{ type: 'text', text: "Tocar la fila abre la hoja para editar el elemento. Lo demás que se puede hacer con él está en el menú de su fila: en el teléfono es una <code>Sheet</code> con las acciones y en escritorio un <code>Menu</code>; el producto elige cuál monta. La hoja de edición no lleva menú." },
				{ type: 'demo', id: "4-options-live-in-the-row", piece: "Sheet", screen: 560 },
			]
		},
		{
			id: "where-each-action-goes",
			level: 3,
			title: "Where each action goes",
			blocks: [
				{ type: 'table', head: ["Place", "What goes there", "Example"], rows: [["En el pie", "Lo que decide el producto, siempre a la vista: la acción que termina la hoja u otra sobre todo el elemento", "Guardar, Eliminar"], ["Arriba a la derecha, check", "Solo en la cabecera que dibuja Telar, hasta la v0.16.0: la acción que termina la hoja; su nombre accesible es el verbo", "Guardar, Crear, Listo"], ["Arriba a la izquierda", "Salir: cerrar o regresar", "X, flecha"], ["Arriba a la derecha, sin check", "Una sola acción sobre lo que la hoja muestra, en una hoja de consulta", "Compartir"], ["En el menú de la fila del elemento", "Acciones sobre todo el elemento que no son el fin de la hoja. La destructiva va al final, separada", "Duplicar, Compartir, Ocultar, Eliminar"], ["En el cuerpo, en su fila", "Acciones sobre una parte del elemento", "Quitar una opción: botón de icono danger"], ["Al final del contenido", "Acciones sobre todo el elemento, en su hoja de edición. Se desplazan con el contenido; la que debe verse siempre va en el pie", "Eliminar"], ["Encima, diálogo", "Confirmar lo que no se deshace, después de elegirlo en el menú de la fila o al final de la hoja", "¿Eliminar este elemento?"]] },
			]
		},
		{
			id: "delete-from-a-sheet",
			level: 3,
			title: "Delete from a sheet",
			blocks: [
				{ type: 'text', text: "Eliminar va al final del contenido de la hoja: un <code>Button</code> de texto en rojo, a todo el ancho y 24 debajo de lo de arriba, que siempre pide confirmar. Es lo último del contenido y se desplaza con él. Toca Eliminar para ver su confirmación." },
				{ type: 'demo', id: "delete", piece: "Sheet" },
				{ type: 'text', text: "Si no se puede eliminar, el botón lleva <code>disabled</code> y su razón en <code>disabledReason</code>: queda a la mitad, no responde y debajo dice por qué." },
				{ type: 'demo', id: "delete-disabled", piece: "Sheet" },
				{ type: 'text', text: "La confirmación es un <code>Dialog</code> escrito junto a su botón, y se abre sobre la hoja: Cancelar y Eliminar del mismo ancho, como todo par de decisiones. Cancelar regresa a la hoja como estaba; Eliminar elimina, también en una página sin JavaScript cuando el diálogo lleva <code>formaction</code>." },
				{ type: 'demo', id: "delete-confirm", piece: "Sheet", flush: true },
			]
		},
		{
			id: "movement",
			level: 3,
			title: "Movement",
			blocks: [
				{ type: 'table', head: ["Change", "Movement", "Duration"], rows: [["Abrir", "Sube desde abajo; el velo aparece", "slide 400, ease-out"], ["Medium a Expanded", "Crece hacia arriba siguiendo el dedo", "sigue el gesto; al soltar, 400 ease-out"], ["Entrar a una sección", "La hoja no se mueve: cambian al instante la cabecera y el contenido. El velo y la altura no se mueven", "sin movimiento"], ["Regresar", "Lo mismo, al revés", "sin movimiento"], ["Cerrar", "Baja; el velo se va", "base 200, ease-fold"], ["Menos movimiento", "Todo cambia con un fundido", "fast 150"]] },
			]
		},
		{
			id: "sheet-rules",
			level: 3,
			title: "Sheet rules",
			blocks: [
				{ type: 'rules', items: ["La flecha (o la X) y Escape: en la hoja cierran, en una sección regresan un paso. Tocar el velo cierra la hoja completa desde cualquier sección, como jalarla hacia abajo: pregunta antes si ella o una sección tienen cambios sin guardar, y no cierra mientras guarda.", "Jalar la hoja hacia abajo a media altura la cierra desde cualquier sección, y pregunta antes si ella o una sección tienen cambios sin guardar: el gesto oculta, no regresa. A altura completa, jalarla hacia abajo la baja a media altura, y al regresar a la pantalla anterior conserva esa altura.", "Regresar de una sección conserva lo que se eligió o escribió, y la altura a la que quedó la hoja. Cerrar la hoja con cambios sin guardar pregunta con un diálogo. Seguir editando regresa al último campo de texto en el que se escribió, en la pantalla más cercana con cambios sin guardar (la visible primero), y le da el foco; en la pantalla visible el teléfono abre el teclado ahí. Si la pantalla más cercana con cambios no tiene un campo de texto escrito, la hoja se queda como estaba.", "Una sección puede abrir otra, hasta dos de profundidad; al regresar de la segunda se ve la primera. Si hace falta más, el flujo es una pantalla, no una hoja.", "Con <code>header</code> y <code>footer</code>, el producto decide qué acciones lleva la hoja y dónde van: la que la termina va en la cabecera o en el pie.", "En la cabecera que dibuja Telar, hasta la v0.16.0, la acción que termina la hoja es el check, y su nombre cambia con el estado: Guardar en la hoja, Listo en la sección. Siempre una sola. A la derecha de la cabecera de una sección solo está el check o la acción de la propia sección, nunca los de la hoja.", "Mientras no hay nada que guardar, el botón que guarda está deshabilitado.", "A la derecha de la cabecera que dibuja Telar va a lo más un botón, nunca un menú: las demás acciones del elemento están en el menú de su fila.", "Una hoja de consulta, sin check, puede llevar a la derecha de la cabecera una sola acción sobre lo que muestra. En la que dibuja Telar, si lleva check, ahí solo está el check.", "En la cabecera que dibuja Telar, nunca un botón destructivo junto al check. Eliminar está en el menú de la fila y, si el elemento tiene hoja de edición, también al final de ella. En los dos lugares se confirma con el mismo diálogo.", "Una hoja que solo tiene switches no lleva check: cada switch aplica al tocarlo y la hoja se cierra con la X.", "Dentro de una hoja no se abre una hoja de acciones: sería una hoja sobre otra.", "La cabecera de la hoja corta recto y sin línea divisora: es la misma superficie, y el contenido desaparece debajo de ella sin desenfoque ni degradado.", "El indicador y la cabecera arrastran la hoja siempre; el cuerpo, solo cuando está arriba de su desplazamiento.", "Mientras hay una capa abierta, la página de atrás queda quieta, también en el iPhone y con el teclado abierto: arrastrar sobre el velo o la cabeza no la mueve y el contenido de la hoja se desplaza solo dentro de ella. Al cerrar la última capa, la página queda donde estaba.", "En computadora, hasta la v0.16.0, la hoja es un panel centrado de 560 de ancho; los estados y las secciones funcionan igual, sin el indicador. En su lugar va un <code>Dialog</code>."] },
			]
		},
	],
};
