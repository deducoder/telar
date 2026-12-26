import type { Docs } from './types';

/** The page of the board 05d Photo cards: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "grid",
			level: 2,
			title: "Grid",
			blocks: [
				{ type: 'text', text: "La base de un catálogo, sin límite de tarjetas (t-cardgrid)." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Columnas", "Dos iguales, que pueden encoger"], ["Entre tarjetas", "16 en los dos sentidos, también en un teléfono de 320"], ["Foto", "1:1"], ["Nombre", "Hasta dos líneas, en la letra del texto"], ["Descripción", "Hasta dos líneas"]] },
				{ type: 'rules', items: [
					"<b>Parejas en cada fila.</b> Las tarjetas de una fila miden lo mismo y lo que sobra queda sobre el precio.",
					"<b>La última no se estira.</b> Con un número impar, queda sola en su columna."
				] },
				{ type: 'text', text: "La tarjeta que vende en cuadrícula, grande y horizontal (<code>t-card--sell</code>) y su rejilla (<code>t-cardgrid</code>) se quitan en la v0.16.0. Mientras tanto se ven igual." },
				{ type: 'demo', id: "grid", piece: "CardSell" },
			]
		},
		{
			id: "featured-row",
			level: 2,
			title: "Featured row",
			components: ["CardRow"],
			blocks: [
				{ type: 'text', text: "De 2 a 6 elementos que el negocio quiere empujar, en su propia sección antes de la base." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Tarjeta", "Una vez y media la de la cuadrícula"], ["Foto", "1:1"]] },
				{ type: 'rules', items: [
					"<b>La siguiente asoma.</b> Van en una fila que se desliza: la siguiente asoma para decir que hay más, se detiene en cada tarjeta y no avanza sola."
				] },
				{ type: 'text', text: "La fila (<code>CardRow</code>) y la tarjeta destacada (<code>t-card--feature</code>) se quitan en la v0.16.0. Mientras tanto se ven igual." },
				{ type: 'demo', id: "featured-row", piece: "CardSell" },
			]
		},
		{
			id: "large-card",
			level: 2,
			title: "Large card",
			blocks: [
				{ type: 'text', text: "Un elemento que vale por sí solo, como el del día: una por pantalla, arriba de todo." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Tarjeta", "Toda la columna"], ["Foto", "1:1"], ["Descripción", "Hasta dos líneas, y termina antes del botón"]] },
				{ type: 'rules', items: [
					"<b>El texto, en su placa.</b> Va en una placa de la superficie dentro de la foto: el nombre, la descripción, el precio y la acción de ícono."
				] },
				{ type: 'demo', id: "large-card", piece: "CardSell" },
			]
		},
		{
			id: "small-horizontal",
			level: 2,
			title: "Small horizontal",
			blocks: [
				{ type: 'text', text: "La de la cuadrícula cuando el texto decide y las fotos son irregulares, en una lista." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Foto", "Cuadrada de 88"], ["Alto", "104"], ["Nombre", "Una línea"], ["Descripción", "Una línea"]] },
				{ type: 'rules', items: [
					"<b>Al alto de la foto.</b> El nombre y la descripción, con el precio y la acción, ocupan el alto de la foto.",
					"<b>El texto no llega al botón.</b> El nombre y la descripción se cortan con «…» antes de la columna del botón."
				] },
				{ type: 'demo', id: "small-horizontal", piece: "CardSell" },
			]
		},
		{
			id: "featured-horizontal",
			level: 2,
			title: "Featured horizontal",
			blocks: [
				{ type: 'text', text: "La destacada cuando el texto decide." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Foto", "Cuadrada de 136"], ["Alto", "152"], ["Nombre", "Hasta dos líneas"], ["Descripción", "Una línea"]] },
				{ type: 'rules', items: [
					"<b>Se desliza de una en una.</b> Varias van a todo el ancho en una fila (CardRow con full): la tarjeta se detiene entera y debajo van los puntos (PageDots) que dicen en cuál se está."
				] },
				{ type: 'text', text: "La fila (<code>CardRow</code>) se quita en la v0.16.0; los puntos (<code>PageDots</code>) se quedan. Mientras tanto funciona igual." },
				{ type: 'demo', id: "featured-horizontal", piece: "CardSell" },
			]
		},
		{
			id: "position-dots",
			level: 2,
			title: "Position dots",
			components: ["PageDots"],
			blocks: [
				{ type: 'text', text: "Solo en una fila que se desliza de una en una a todo el ancho, como la de las horizontales destacadas: una fila así no deja ver cuántas hay ni en cuál se está." },
				{ type: 'rules', items: [
					"<b>El punto largo es el actual.</b> Debajo, centrados, van los puntos (PageDots): uno por tarjeta, y el de la tarjeta en pantalla es más largo y del color del texto.",
					"<b>Se cambia deslizando.</b> Los puntos siguen a la fila solos; no son botones.",
					"<b>Solo donde hacen falta.</b> Con una sola tarjeta no hay puntos, y la fila de destacados, donde asoma la siguiente, no los lleva."
				] },
				{ type: 'text', text: "La fila de estos ejemplos (<code>CardRow</code>) se quita en la v0.16.0; los puntos (<code>PageDots</code>) se quedan y van bajo lo que se desliza de lado de una en una. Mientras tanto funciona igual." },
				{ type: 'states', id: "position-dots-states", piece: "PageDots", states: [
					{ id: "position-dots-first", name: "Primera", text: "En la primera tarjeta, el punto largo es el primero." },
					{ id: "position-dots-last", name: "Última", text: "En la última tarjeta, el punto largo es el último." },
				] },
			]
		},
		{
			id: "small-row",
			level: 2,
			title: "Small row",
			blocks: [
				{ type: 'text', text: "Otros de su sección, debajo del detalle de algo que se vende, van en una fila de tarjetas chicas (CardRow con small)." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Cada tarjeta", "144"], ["La fila", "De borde a borde de la pantalla, y asoma la siguiente"], ["Nombre", "Hasta dos líneas"]] },
				{ type: 'rules', items: [
					"<b>Se agrega desde su detalle.</b> Cada tarjeta lleva su foto o el ícono de imagen, su nombre y su precio, sin botón de agregar; la foto y el nombre llevan al detalle."
				] },
				{ type: 'text', text: "La fila de tarjetas chicas (<code>CardRow</code> con <code>small</code>) se quita en la v0.16.0. Mientras tanto funciona igual." },
				{ type: 'demo', id: "small-row", piece: "CardSell" },
			]
		},
		{
			id: "marks",
			level: 2,
			title: "Marks",
			components: ["TimeLeft"],
			blocks: [
				{ type: 'text', text: "Una sola marca sobre la foto (t-card-tag): lo que cambia de un elemento a otro y no merece su propia sección, que es el tiempo que le queda y su descuento." },
				{ type: 'table', head: ["Momento", "Qué marca lleva"], rows: [["Antes de empezar", "El estado Programado (Badge con status scheduled) con su reloj y su hora de inicio, sin agregar y con el precio apagado (is-off)"], ["En curso", "TimeLeft: una insignia neutral con reloj que dice hasta cuándo; al llegar al umbral del producto pasa a aviso"], ["Terminado", "La insignia queda apagada y sin ícono, sin agregar y con el precio apagado"], ["Con descuento", "Una insignia de acento sin ícono con su valor, y el precio anterior tachado (s) cuando lo hay"]] },
				{ type: 'rules', items: [
					"<b>Siempre en la misma esquina.</b> Va en la esquina de arriba al inicio, a 8 en todos los tamaños.",
					"<b>El tiempo también se oye.</b> El lector de pantalla trata TimeLeft como temporizador, y el paso a aviso se anuncia una sola vez.",
					"<b>El tiempo gana al descuento.</b> Con tiempo y descuento a la vez se marca el tiempo, y el descuento se lee en el precio tachado.",
					"<b>Se lee sobre cualquier foto.</b> Toda marca es sólida sobre la foto y su texto tiene contraste AA sobre su fondo, en tema claro y oscuro."
				] },
				{ type: 'demo', id: "marks", piece: "CardSell" },
				{ type: 'rules', items: [
					"<b>Lo que es sección, sin marca.</b> No se marca lo que puede nombrarse como sección, apartado o pantalla: destacados, favoritos, temporada, nuevos. Va en su propia sección, con su título."
				] },
			]
		},
		{
			id: "shapes-and-families",
			level: 2,
			title: "Shapes and families",
			blocks: [
				{ type: 'text', text: "La forma la elige el contenido y el tamaño, cuánto se quiere empujar." },
				{ type: 'table', head: ["Forma", "Cuándo"], rows: [["Vertical", "Cuando la foto decide."], ["Horizontal", "Cuando el texto decide y las fotos son irregulares."], ["Sin foto", "Una tarjeta a la que le falta su foto guarda su lugar (t-img--empty), del tamaño, el radio y el fondo de la foto, con su nombre en la letra de texto (t-img-name, o name de LazyImage): centrado, en el color de texto secundario y hasta tres líneas. El resto de la tarjeta queda igual. Una sección donde ningún elemento tiene foto usa filas (t-row)."]] },
				{ type: 'table', head: ["Familia", "Tamaños", "Cuántas"], rows: [["Base", "Cuadrícula y horizontal chica", "Sin límite"], ["Destacadas", "Destacada y horizontal destacada", "De 2 a 6, en su propia sección antes de la base"], ["Grande", "Grande", "Una por pantalla"]] },
			]
		},
		{
			id: "price-in-the-detail",
			level: 2,
			title: "Price in the detail",
			blocks: [
				{ type: 'text', text: "En el detalle de un elemento, bajo su foto, el precio se lee grande (<code>t-detail-price</code>): en la letra del texto a 24 y con números tabulares." },
				{ type: 'rules', items: [
					"<b>El descuento, a su lado.</b> Sin descuento va solo. Con descuento, a su lado va el precio anterior tachado, más chico y en el color secundario, y al final la etiqueta del descuento, centrados en una fila.",
					"<b>Ningún precio se corta.</b> Si no caben, la etiqueta baja a la línea siguiente."
				] },
				{ type: 'text', text: "<code>t-detail-price</code> se quita en la v0.16.0. Mientras tanto se ve igual." },
				{ type: 'demo', id: "detail-price", piece: "DetailPrice", caption: "Sin descuento y con descuento." },
			]
		},
		{
			id: "text-limits",
			level: 2,
			title: "Text limits",
			blocks: [
				{ type: 'text', text: "Cuánto texto se ve en cada tamaño y cuántos caracteres escribe el producto." },
				{ type: 'table', head: ["Tamaño", "Nombre", "Descripción"], rows: [["Cuadrícula", "2 líneas", "2 líneas"], ["Destacada", "2 líneas", "2 líneas"], ["Grande", "2 líneas", "2 líneas, antes del botón"], ["Horizontal chica", "1 línea, antes del botón", "1 línea, antes del botón"], ["Horizontal destacada", "2 líneas", "1 línea, antes del botón"]] },
				{ type: 'table', head: ["Texto", "Para leerse entero", "Como máximo"], rows: [["Nombre", "Hasta 30 caracteres", "40 caracteres"], ["Descripción", "Hasta 28 caracteres", "75 caracteres"]] },
				{ type: 'rules', items: [
					"<b>Lo largo se corta.</b> Lo que no cabe se corta con «…» al final de sus líneas."
				] },
			]
		},
	],
	rules: [
		"<b>El punto actual cambia de forma.</b> Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento.",
		"<b>Una sola familia.</b> 8 de margen dentro de la tarjeta de 28, foto concéntrica de radio 20, texto a 20 del borde, nombre en la letra del texto (500 16/24), dato a la izquierda y acción a la derecha.",
		"<b>La misma acción en todas.</b> La acción de toda tarjeta es el botón de ícono primario de 44.",
		"<b>El nombre abre, la acción agrega.</b> El nombre o la foto pueden ser el enlace a su elemento, en la tarjeta y en la fila: se ven como texto y foto, sin el color ni el subrayado de un enlace, con el anillo de Telar al llegar con el teclado. La acción agrega sin abrir el elemento.",
		"<b>Lo no disponible no se agrega.</b> Lo que no está disponible pierde su acción y su dato pasa a muted; la insignia lo dice sobre la foto.",
		"<b>Se mueve quien la desliza.</b> Ninguna tarjeta ni fila avanza sola.",
		"<b>Una marca por tarjeta como máximo.</b> Nunca el descuento en lugar del tiempo cuando hay los dos: nada avisaría que se acaba.",
		"<b>Marcas con lo que ya existe.</b> Nunca una pieza nueva ni colores fuera de los tokens para las marcas; nunca el descuento en verde, que ya dice «Hecho», ni el tiempo en añil, que se confunde con la acción.",
		"<b>Cada tamaño se distingue.</b> Nunca una horizontal chica de 120 con foto de 104: casi no se distingue de la destacada.",
		"<b>En la chica, una línea.</b> Nunca una horizontal chica con el nombre en dos líneas: deja más aire abajo que arriba.",
		"<b>La chica también describe.</b> Nunca una horizontal chica sin descripción: la descripción cabe en su tamaño.",
		"<b>La destacada va entera.</b> Nunca una horizontal destacada angostada para que asome la siguiente: de la descripción solo se ve la primera palabra.",
		"<b>La acción, sin texto.</b> Nunca la acción con texto en la destacada o en la grande: se amontona y agrupa la descripción en un bloque.",
		"<b>El texto no pisa la acción.</b> Nunca una descripción que pasa por encima de la acción: deja un espacio negativo extraño junto al botón."
	]
};
