import type { Docs } from './types';

/** The page of List and ListItem, and of the rest of the board 04 Lists: the rows, the groups and the lists that are only classes, RemovedPlace and Sortable. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["List", "ListItem"],
			blocks: [
				{ type: 'text', text: "<code>List</code> es el grupo y <code>ListItem</code>, cada fila. Con <code>href</code> u <code>onclick</code>, la fila entera se toca y lleva su flecha. Pasa el cursor por la de en medio: sus dos líneas se ocultan." },
				{ type: 'try', id: "try-list", piece: "List" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Sus filas con otras piezas." }]
		},
		{
			id: "what-applies-at-once",
			level: 3,
			title: "What applies at once",
			blocks: [
				{ type: 'text', text: "Un <code>Switch</code> ya es una fila, y un <code>Select</code> con <code>compact</code> va al final de la suya. Si algo no se guardó, la fila lo dice bajo su nombre: aquí pasa la primera vez que cambias el resumen." },
				{ type: 'demo', id: "what-applies-at-once", piece: "List" },
			]
		},
		{
			id: "in-a-card",
			level: 3,
			title: "In a card",
			blocks: [
				{ type: 'text', text: "Una tarjeta o una hoja ya es una caja: adentro, la lista va sin fondo (<code>plain</code>)." },
				{ type: 'demo', id: "in-a-card", piece: "List" },
			]
		},
		{
			id: "take-one-out",
			level: 3,
			title: "Take one out",
			blocks: [
				{ type: 'text', text: "Cada quien con su <code>Avatar</code> y el botón que lo quita. Solo se toca el botón; la fila no cambia." },
				{ type: 'demo', id: "take-one-out", piece: "List" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "La fila de en medio, en cada estado. El estado es una forma propia dentro del grupo, igual que una opción de menú." },
				{ type: 'state-table', id: "try-list", piece: "List" },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Margen", "8"], ["Esquina", "8"], ["Hover", "<code>text</code> al 6 %"], ["Presionado", "<code>text</code> al 12 %"], ["Foco", "Anillo interno de 1.5 en <code>line-strong</code>"]] },
				{ type: 'rules', items: [
					"<b>Sin línea junto al estado.</b> La fila que se señala, se presiona o tiene el foco oculta sus dos líneas, la de arriba y la de abajo.",
					"<b>Lo que se lee, sin estados.</b> La lista de datos no se toca y no tiene estados."
				] },
			]
		},
		{
			id: "row",
			level: 2,
			title: "Row",
			blocks: [
				{ type: 'text', text: "Una cosa de una lista: imagen opcional, nombre, detalle y una acción o un chevron al final. Todo en la letra de interfaz." },
				{ type: 'demo', id: "row", piece: "Row" },
				{ type: 'rules', items: [
					"<b>Seguidas, en una pila.</b> Varias filas o tarjetas seguidas van en una pila (<code>t-stack</code>): una debajo de otra, a 8 entre ellas y al ancho de la columna. La pila no trae margen: el cuerpo de la pantalla o la sección la separa de los demás bloques como a cualquier otro.",
					"<b>Todas del mismo alto.</b> Cuando el detalle puede ser largo y todas las filas deben medir lo mismo, la fila lleva <code>t-row--fixed</code>: su segunda línea se queda en una sola y termina en puntos suspensivos. Vale igual en la fila que abre (<code>t-row--open</code>).",
					"<b>Un enlace también abre.</b> La fila que abre su detalle puede hacerlo con un enlace (<code>a.t-row-open</code>), que funciona sin scripts y se ve y responde igual que la que abre con un botón, con su flecha al final.",
					"<b>El precio se ve completo.</b> Cuando su segunda línea junta una descripción y un precio, la descripción va en <code>t-row-cut</code>: termina en puntos suspensivos y el precio se ve completo, en una sola línea también en una pantalla angosta."
				] },
				{ type: 'text', text: "Dos filas que abren con enlace: la descripción se corta y el precio se queda." },
				{ type: 'demo', id: "row-open-link", piece: "Row" },
			]
		},
		{
			id: "group-and-line",
			level: 2,
			title: "Group and line",
			blocks: [
				{ type: 'text', text: "Un grupo junta líneas de ajustes en una pieza de 16." },
				{ type: 'rules', items: [
					"<b>El fondo es del grupo.</b> Las líneas no llevan fondo propio; las separa una línea.",
					"<b>El título no entra.</b> Va fuera, en el margen."
				] },
				{ type: 'demo', id: "group-and-line", piece: "DescriptionList" },
			]
		},
		{
			id: "sections-and-groups",
			level: 2,
			title: "Sections and groups",
			blocks: [
				{ type: 'text', text: "Cómo se arma una pantalla de ajustes o de datos." },
				{ type: 'text', text: "Dos bordes, siempre los mismos, que el ejemplo marca con líneas punteadas." },
				{ type: 'table', head: ["Borde", "Qué va ahí"], rows: [["El margen", "Las cajas (campo, grupo, fila) y los títulos"], ["A 16 dentro de la caja", "El texto de cualquier caja"]] },
				{ type: 'demo', id: "sections-and-groups", piece: "DescriptionList" },
				{ type: 'rules', items: [
					"<b>El título, fuera de la caja.</b> El título de una sección va siempre fuera de la caja, en el margen, y nunca dentro de un grupo. Es la misma pieza que Section head.",
					"<b>Cada campo ya es caja.</b> Los campos no van dentro de un grupo: cada uno ya es una caja. Se separan 16 entre sí. Solo los que abre una opción de <code>Choice</code> van dentro del suyo, debajo de su fila.",
					"<b>El texto, siempre a 16.</b> Un grupo junta líneas sin relleno propio: ajustes con switch, lista de datos, filas que navegan. Tiene 8 de margen y cada línea 8 más, así el texto queda a 16, como en un campo o una fila.",
					"<b>Más aire entre secciones.</b> Saltos de 10 Layout: 16 del título a su contenido, 16 entre piezas, 40 entre secciones (48 tablet, 64 desktop)."
				] },
			]
		},
		{
			id: "group-or-loose",
			level: 3,
			title: "Group or loose",
			blocks: [
				{ type: 'text', text: "Se decide por la pieza, no por el tema: si la pieza ya es una caja, va suelta; si no tiene relleno propio, necesita un grupo que le dé uno." },
				{ type: 'table', head: ["Piece", "Goes", "Why"], rows: [["Campo, área de texto, campo con prefijo", "Suelta", "Ya es una caja con relleno."], ["Fila, choice row, tarjeta", "Suelta", "Ya es una caja; entre ellas van 8."], ["Línea con switch o con valor", "En grupo", "No tiene relleno; el grupo le da área y la separa con una línea."], ["Lista de datos, filas que navegan", "En grupo", "Igual que la línea."], ["Una sola línea suelta entre campos", "En un grupo de una", "Así se lee como pieza y su área de toque se ve."], ["Una sola fila que se toca", "Suelta, como fila", "Un grupo de una no dice cuál fila se toca: al tocarla el relleno del grupo queda como marco de una pieza que ya es una caja."], ["Una lista que hoy tiene un elemento", "En su grupo", "Una lista crece: si cambiara de pieza al llegar el segundo elemento, la pantalla saltaría."], ["Campos y líneas en una misma sección", "Campos sueltos arriba, grupo de líneas abajo", "Una sección no mezcla los dos dentro de una caja."], ["Un botón de agregar al final de un grupo", "Fuera del grupo, debajo, en el margen", "Es una acción sobre la lista, no una línea de ella."]] },
				{ type: 'rules', items: [
					"<b>Una que se toca, suelta.</b> Un grupo con una sola fila que se toca no es un grupo: va como fila suelta (<code>t-row</code>) y se enciende completa.",
					"<b>El marco dice cuál.</b> El marco al tocar queda solo en los grupos de varias filas, donde dice cuál se toca.",
					"<b>Sin toque, en su grupo.</b> Una línea con switch o con valor que no se toca sigue en su grupo de una.",
					"<b>Suelta, si siempre es una.</b> La fila suelta es para un grupo que, por su naturaleza, siempre tiene una sola fila que se toca, como los datos de acceso de una cuenta.",
					"<b>Lo que crece no cambia.</b> Una lista que puede tener uno o más elementos se queda en su grupo aunque hoy tenga uno: si cambiara de pieza al llegar el segundo, la pantalla saltaría."
				] },
				{ type: 'text', text: "Arriba, una sola fila que se toca: suelta, se enciende completa. En medio, varias filas en un grupo: se enciende la que se toca y el relleno del grupo la enmarca. Abajo, una lista que hoy tiene un elemento: sigue en su grupo." },
				{ type: 'demo', id: "group-or-loose", piece: "Row" },
			]
		},
		{
			id: "fields-and-cards",
			level: 3,
			title: "Fields and cards",
			blocks: [
				{ type: 'text', text: "Un campo ya es una caja. Se meten en otra solo para separarlos de lo demás, nunca para adornar." },
				{ type: 'text', text: "Una parte de la página que pide escribir: sus campos van en una tarjeta con esa parte." },
				{ type: 'demo', id: "fields-and-cards-part", piece: "Card" },
				{ type: 'text', text: "Un conjunto de campos que se repite: cada uno en su tarjeta, con el título dentro." },
				{ type: 'demo', id: "fields-and-cards-repeat", piece: "Card" },
				{ type: 'rules', items: [
					"<b>Cajas, solo para separar.</b> Una caja lleva campos solo si los separa de otra cosa que está en la misma pantalla u hoja. La única caja que lleva campos es <code>Card</code>; un grupo solo lleva los que abre una opción de <code>Choice</code>, debajo de su fila.",
					"<b>La hoja ya los separa.</b> Cuando una hoja o una pantalla es el formulario, sus campos van sueltos.",
					"<b>Una parte, en su tarjeta.</b> Cuando una parte de una página pide escribir, sus campos van en una tarjeta con esa parte.",
					"<b>Cada conjunto, su tarjeta.</b> Cuando un conjunto de dos o más campos se repite, o puede repetirse porque se agregan más, cada conjunto va en su propia <code>Card</code>, con el título en su cabecera y los campos en su contenido, también cuando hay uno solo.",
					"<b>Un solo conjunto, suelto.</b> Cuando un conjunto de dos o más campos no puede repetirse y no hay nada de qué separarlo, sus campos van sueltos.",
					"<b>De un campo, sueltos.</b> Cuando cada repetición tiene un solo campo, los campos van sueltos.",
					"<b>El del switch, debajo.</b> Cuando un switch muestra un campo, el campo va suelto debajo del grupo del switch.",
					"<b>Cada tema, con su título.</b> Los campos de temas distintos se separan con títulos de sección, no con cajas."
				] },
			]
		},
		{
			id: "description-list-and-link-rows",
			level: 2,
			title: "Description list and link rows",
			blocks: [
				{ type: 'text', text: "Pares de etiqueta y valor, y filas que llevan a otra pantalla. Los números van tabulares." },
				{ type: 'text', text: "Dos filas que solo se leen. No abren nada, así que no cambian al tocarlas." },
				{ type: 'rules', items: [
					"<b>Con detalle, dos líneas.</b> La de dos líneas (<code>t-dl-2</code>) lleva el detalle bajo el nombre y un dato breve al final, en el color de texto secundario.",
					"<b>En una, se corta el valor.</b> La de una línea (<code>t-dl-1</code>) deja el nombre completo y corta su valor con puntos suspensivos."
				] },
				{ type: 'demo', id: "description-list-and-link-rows", piece: "DescriptionList" },
			]
		},
		{
			id: "rows-that-open-another-sheet",
			level: 3,
			title: "Rows that open another sheet",
			blocks: [
				{ type: 'text', text: "Una fila de datos que abre otra hoja lleva su flecha al final." },
				{ type: 'rules', items: [
					"<b>La flecha no cambia.</b> La flecha mide siempre 20, con valor y sin él; el valor va a la derecha, junto a la flecha.",
					"<b>Quitar, con su botón.</b> Para quitar algo de una lista de lo elegido, la fila lleva al final un botón de ícono que dice qué quita (Quitar Detalle dos). Su ícono va donde iría la flecha y la fila no se marca al pasar sobre ella: solo actúa el botón.",
					"<b>El estado, con su nombre.</b> En una fila con estado, el estado va con su símbolo y su nombre antes de la flecha (<code>Badge</code> con <code>plain</code>): en una hoja se lee, no se escanea.",
					"<b>Con dos renglones, sin valor.</b> Una fila de dos renglones lleva solo la flecha, sin valor."
				] },
				{ type: 'demo', id: "rows-that-open-another-sheet", piece: "DescriptionList" },
			]
		},
		{
			id: "what-turns-on-and-has-a-detail",
			level: 3,
			title: "What turns on and has a detail",
			blocks: [
				{ type: 'text', text: "Cuando varias cosas se activan y cada una puede tener sus datos, la lista solo ordena y lleva al detalle: cada cosa es una fila con flecha, las activas arriba y las inactivas abajo." },
				{ type: 'text', text: "La lista: activas arriba, inactivas abajo, todas con flecha." },
				{ type: 'demo', id: "what-turns-on-list", piece: "Row" },
				{ type: 'text', text: "El detalle: el interruptor en su grupo y, debajo, sus campos sueltos." },
				{ type: 'demo', id: "what-turns-on-detail", piece: "Switch" },
				{ type: 'rules', items: [
					"<b>La lista solo lleva al detalle.</b> Cada cosa es una fila con flecha que abre su detalle; la lista no lleva interruptores.",
					"<b>Lo activo, primero.</b> Las activas van arriba y las inactivas abajo, cada grupo con su título; un grupo vacío no se dibuja.",
					"<b>El renglón chico orienta.</b> El renglón chico de una activa dice lo que tiene guardado; el de una inactiva, qué es.",
					"<b>Encender es lo primero.</b> En el detalle, el interruptor va hasta arriba, en su grupo, y aplica al tocarlo.",
					"<b>Igual para todas.</b> Encender y apagar vive en el detalle, hasta arriba, igual para todas, tengan campos o no.",
					"<b>Los campos esperan a Guardar.</b> Sus campos van sueltos debajo y se guardan con el botón de guardar; sin campos, el detalle no lo lleva.",
					"<b>Sin datos, aún no se activa.</b> Encender algo que aún no tiene sus datos muestra sus campos; queda activo al guardarlos.",
					"<b>El menú no enciende nada.</b> El menú de tres puntos de una fila es solo para opciones generales, nunca para encender o apagar."
				] },
			]
		},
		{
			id: "row-or-card",
			level: 2,
			title: "Row or card",
			blocks: [
				{ type: 'text', text: "El principio: lo que se abre en otro lugar es una fila dentro de un grupo; lo que se trabaja ahí mismo es su propia tarjeta. Un solo elemento sigue la misma regla: una fila en un grupo de una, o una tarjeta." },
				{ type: 'text', text: "Un elemento: la fila que se abre en otra pantalla y la tarjeta que se trabaja aquí." },
				{ type: 'demo', id: "row-or-card-one", piece: "Row" },
				{ type: 'text', text: "Varios elementos: sus filas comparten un grupo, con el símbolo del estado al final; cada tarjeta va suelta, con el estado en la línea de detalle de su cabecera." },
				{ type: 'demo', id: "row-or-card-many", piece: "Row" },
				{ type: 'rules', items: [
					"<b>El estado, según la forma.</b> En una fila que abre su detalle, el estado es solo el símbolo, al final y antes del chevron o del menú; en una tarjeta, el símbolo con su nombre va en la línea de detalle de su cabecera, sin relleno.",
					"<b>Nunca una caja en otra.</b> Una tarjeta nunca va dentro de un grupo: ya es una caja.",
					"<b>Nunca formas mezcladas.</b> En una sección todos los elementos usan la misma forma: o todos son filas de un grupo o todos son tarjetas."
				] },
			]
		},
		{
			id: "removed-place",
			level: 2,
			title: "Removed place",
			components: ["RemovedPlace"],
			blocks: [
				{ type: 'text', text: "Lo que se quita de una lista deja su lugar, del mismo tamaño y forma, con lo quitado atenuado y Deshacer, para que la persona vea qué quitó y lo regrese ahí mismo. Con <code>RemovedPlace</code>." },
				{ type: 'text', text: "Quita una fila desde su menú: queda su lugar con Deshacer un momento, o hasta que quitas otra de su lista o sales de la pantalla; entonces lo que sigue se desliza a su lugar." },
				{ type: 'demo', id: "removed-place", piece: "RemovedPlace" },
				{ type: 'rules', items: [
					"<b>Deshacer, no un aviso.</b> Lo que se quita de una lista deja su lugar con Deshacer (<code>RemovedPlace</code>), nunca un aviso con acción: el lugar se cierra solo a los 8 s, con el tiempo detenido mientras el dedo o el foco están en la lista, y también cuando se quita otra cosa o se sale de la pantalla.",
					"<b>Solo lo último.</b> Hay un lugar a la vez en cada lista, el de lo último que se quitó: quitar otra cosa de la lista cierra el anterior, y lo demás se reacomoda llevando consigo el lugar nuevo.",
					"<b>Misma forma, atenuada.</b> El lugar conserva la estructura de lo quitado: solo cambian el relleno, que se va, y la línea, que se vuelve punteada; todo lo quitado queda atenuado, también la foto, sin ocultar nada.",
					"<b>Deshacer dice qué regresa.</b> Deshacer es una terciaria chica con su caja en el borde del contenido. El lector de pantalla oye «Deshacer quitar» con el nombre de lo quitado.",
					"<b>Deslizar ya confirma.</b> Lo que se quita deslizando ya confirma con su gesto, sin preguntar, y también deja su lugar con Deshacer; lo que cambia sin irse, como un interruptor, se regresa con su mismo control."
				] },
			]
		},
		{
			id: "section-head",
			level: 2,
			title: "Section head",
			blocks: [
				{ type: 'text', text: "La sección abre con su título y, si hace falta, una acción de texto a la derecha." },
				{ type: 'demo', id: "section-head", piece: "SectionHead" },
				{ type: 'rules', items: [
					"<b>El nivel no cambia el tamaño.</b> El título va en sans 18/26, peso 500, como el de <code>t-section</code>, sea <code>h2</code>, <code>h3</code> o <code>h4</code>: el nivel es para el lector de pantalla. La serif queda solo en el título de la pantalla. Lo de la derecha va centrado con el título."
				] },
			]
		},
		{
			id: "sortable",
			level: 2,
			title: "Sortable",
			components: ["Sortable"],
			blocks: [
				{ type: 'text', text: "Se ordena con el asa. El elemento que se arrastra sube al nivel 2 y los demás se recorren para abrirle espacio donde caerá; al soltarlo llega a ese espacio." },
				{ type: 'table', head: ["Movimiento", "Tiempo"], rows: [["Los demás se recorren", "<code>--motion-base</code>, ease-out"], ["Lo soltado llega a su espacio", "<code>--spring</code>"]] },
				{ type: 'rules', items: [
					"<b>También con el teclado.</b> Con el teclado las filas también se deslizan; con menos movimiento cambian de lugar sin deslizarse."
				] },
				{ type: 'demo', id: "sortable", piece: "Sortable" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Filas que abren algo o dicen un dato", "List"], ["Elegir una o varias opciones de una lista", "Choice"], ["Acciones sobre algo, desde un botón", "Menu"], ["Filas que cambian de orden", "Sortable"]] },
	rules: [
		"<b>Una fila, una acción.</b> Si abre algo, no lleva otro botón: el dedo se equivoca.",
		"<b>Todas las filas empiezan igual.</b> O todas llevan símbolo, o ninguna.",
		"<b>Todo en letra de interfaz.</b> Voz o interfaz (07 Typography): el título de una sección o de un grupo va en la letra de interfaz, en 500. Todo lo que va dentro de la lista, también el nombre de cada elemento, va en la de interfaz: se escanea, no se lee.",
		"<b>Una fila es nivel 1.</b> No lleva sombra aunque se toque (06 Elevation).",
		"<b>Se toca la fila completa.</b> Toda la fila es el área de toque cuando lleva a otra pantalla; si tiene una acción propia, la acción es un botón de icono plain.",
		"<b>Si no navega, sin flecha.</b> El chevron solo aparece cuando la fila abre algo. En <code>List</code> lo pone Telar, no el producto.",
		"<b>La flecha ya lo dice.</b> Nunca «Editar» como valor de una fila: la flecha ya dice que se abre.",
		"<b>Más de siete, en filas.</b> Una lista de más de siete elementos parecidos usa filas; menos de siete ajustes, un grupo.",
		"<b>No hace falta arrastrar.</b> El asa de ordenar también responde al teclado: flechas arriba y abajo.",
		"<b>Una sola no se ordena.</b> Con un solo elemento no hay asa ni ayuda de arrastre: la fila alinea su texto a 16 como cualquier fila (<code>.d-sort .it.no-grip</code>). Al llegar el segundo, aparecen a la vez las asas de todas las filas y la ayuda."
	]
};
