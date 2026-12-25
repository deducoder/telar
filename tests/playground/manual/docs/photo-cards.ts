import type { Docs } from './types';

/** The page of the board 05d Photo cards: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "grid",
			level: 2,
			title: "Grid",
			blocks: [
				{ type: 'text', text: "La base de un catálogo, sin límite de tarjetas (t-cardgrid): dos columnas iguales que pueden encoger, con 16 entre tarjetas en los dos sentidos, también en un teléfono de 320. Foto 1:1, nombre en la letra del texto hasta en dos líneas y descripción hasta en dos; las tarjetas de una fila miden lo mismo y lo que sobra queda sobre el precio. Con un número impar, la última queda sola en su columna, sin estirarse." },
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
				{ type: 'text', text: "De 2 a 6 elementos que el negocio quiere empujar, en su propia sección antes de la base. La tarjeta destacada mide una vez y media la de la cuadrícula, con foto 1:1, y va en una fila que se desliza: la siguiente asoma para decir que hay más, se detiene en cada tarjeta y no avanza sola." },
				{ type: 'text', text: "La fila (<code>CardRow</code>) y la tarjeta destacada (<code>t-card--feature</code>) se quitan en la v0.16.0. Mientras tanto se ven igual." },
				{ type: 'demo', id: "featured-row", piece: "CardSell" },
			]
		},
		{
			id: "large-card",
			level: 2,
			title: "Large card",
			blocks: [
				{ type: 'text', text: "Un elemento que vale por sí solo, como el del día: una por pantalla, arriba de todo. Ocupa toda la columna con foto 1:1, y su texto va en una placa de la superficie dentro de la foto: el nombre, una descripción de hasta dos líneas que termina antes del botón, el precio y la acción de ícono." },
				{ type: 'demo', id: "large-card", piece: "CardSell" },
			]
		},
		{
			id: "small-horizontal",
			level: 2,
			title: "Small horizontal",
			blocks: [
				{ type: 'text', text: "La de la cuadrícula cuando el texto decide y las fotos son irregulares, en una lista: foto cuadrada de 88 y 104 de alto. El nombre y la descripción van en una línea cada uno y, con el precio y la acción, ocupan el alto de la foto; los dos se cortan con «…» antes de la columna del botón." },
				{ type: 'demo', id: "small-horizontal", piece: "CardSell" },
			]
		},
		{
			id: "featured-horizontal",
			level: 2,
			title: "Featured horizontal",
			blocks: [
				{ type: 'text', text: "La destacada cuando el texto decide: foto cuadrada de 136 y 152 de alto, nombre hasta en dos líneas y descripción en una. Varias van a todo el ancho en una fila que se desliza de una en una (CardRow con full): la tarjeta se detiene entera y debajo van los puntos (PageDots) que dicen en cuál se está." },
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
				{ type: 'text', text: "Solo en una fila que se desliza de una en una a todo el ancho, como la de las horizontales destacadas: una fila así no deja ver cuántas hay ni en cuál se está. Debajo, centrados, van los puntos (PageDots): uno por tarjeta, y el de la tarjeta en pantalla es más largo y del color del texto. Siguen a la fila solos; no son botones, se cambia deslizando. Con una sola tarjeta no hay puntos, y la fila de destacados, donde asoma la siguiente, no los lleva." },
				{ type: 'text', text: "La fila de estos ejemplos (<code>CardRow</code>) se quita en la v0.16.0; los puntos (<code>PageDots</code>) se quedan y van bajo lo que se desliza de lado de una en una. Mientras tanto funciona igual." },
				{ type: 'demo', id: "position-dots-first", piece: "PageDots" },
				{ type: 'text', text: "En la última tarjeta, el punto largo es el último." },
				{ type: 'demo', id: "position-dots-last", piece: "PageDots" },
			]
		},
		{
			id: "small-row",
			level: 2,
			title: "Small row",
			blocks: [
				{ type: 'text', text: "Otros de su sección, debajo del detalle de algo que se vende, van en una fila de tarjetas chicas (CardRow con small): cada una mide 144, la fila va de borde a borde de la pantalla y asoma la siguiente. Cada tarjeta lleva su foto o el ícono de imagen, su nombre hasta en dos líneas y su precio, sin botón de agregar: se agrega desde su detalle, y la foto y el nombre llevan ahí." },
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
				{ type: 'text', text: "Sobre la foto va, en la esquina de arriba al inicio y a 8 en todos los tamaños, una sola marca (t-card-tag): lo que cambia de un elemento a otro y no merece su propia sección, que es el tiempo que le queda y su descuento. Antes de empezar, el estado Programado (Badge con status scheduled) con su reloj y su hora de inicio, sin agregar y con el precio apagado (is-off). En curso, TimeLeft: una insignia neutral con reloj que dice hasta cuándo y que el lector de pantalla trata como temporizador; al llegar al umbral del producto pasa a aviso y se anuncia una sola vez. Terminado, la insignia queda apagada y sin ícono, sin agregar y con el precio apagado. Con descuento, una insignia de acento sin ícono con su valor, y el precio anterior tachado (s) cuando lo hay. Con tiempo y descuento a la vez se marca el tiempo, y el descuento se lee en el precio tachado. Toda marca es sólida sobre la foto y su texto tiene contraste AA sobre su fondo, en tema claro y oscuro." },
				{ type: 'demo', id: "marks", piece: "CardSell" },
				{ type: 'text', text: "No se marca lo que puede nombrarse como sección, apartado o pantalla: destacados, favoritos, temporada, nuevos. Va en su propia sección, con su título." },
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
			id: "in-a-screen",
			level: 2,
			title: "In a screen",
			blocks: [
				{ type: 'text', text: "Orden de una pantalla que empuja elementos: grande, destacadas y base. Cada nivel es opcional. Una sección usa una sola forma y un solo tamaño." },
			]
		},
		{
			id: "price-in-the-detail",
			level: 2,
			title: "Price in the detail",
			blocks: [
				{ type: 'text', text: "En el detalle de un elemento, bajo su foto, el precio se lee grande (<code>t-detail-price</code>): en la letra del texto a 24 y con números tabulares. Sin descuento va solo. Con descuento, a su lado va el precio anterior tachado, más chico y en el color secundario, y al final la etiqueta del descuento, centrados en una fila. Si no caben, la etiqueta baja a la línea siguiente y ningún precio se corta." },
				{ type: 'text', text: "<code>t-detail-price</code> se quita en la v0.16.0. Mientras tanto se ve igual." },
				{ type: 'demo', id: "detail-price", piece: "DetailPrice", caption: "Sin descuento y con descuento." },
			]
		},
		{
			id: "text-limits",
			level: 2,
			title: "Text limits",
			blocks: [
				{ type: 'text', text: "Para el producto: el nombre hasta 30 caracteres para leerse entero y 40 como máximo; la descripción hasta 28 y 75 como máximo. Lo que no cabe se corta con «…» al final de sus líneas." },
				{ type: 'table', head: ["Tamaño", "Nombre", "Descripción"], rows: [["Cuadrícula", "2 líneas", "2 líneas"], ["Destacada", "2 líneas", "2 líneas"], ["Grande", "2 líneas", "2 líneas, antes del botón"], ["Horizontal chica", "1 línea, antes del botón", "1 línea, antes del botón"], ["Horizontal destacada", "2 líneas", "1 línea, antes del botón"]] },
			]
		},
	],
	rules: ["Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento. El actual cambia de forma.", "Una sola familia: 8 de margen dentro de la tarjeta de 28, foto concéntrica de radio 20, texto a 20 del borde, nombre en la letra del texto (500 16/24), dato a la izquierda y acción a la derecha.", "La acción de toda tarjeta es el botón de ícono primario de 44.", "El nombre o la foto pueden ser el enlace a su elemento, en la tarjeta y en la fila: se ven como texto y foto, sin el color ni el subrayado de un enlace, con el anillo de Telar al llegar con el teclado. La acción agrega sin abrir el elemento.", "Lo que no está disponible pierde su acción y su dato pasa a muted; la insignia lo dice sobre la foto.", "Ninguna tarjeta ni fila avanza sola.", "Una marca por tarjeta como máximo.", "Nunca el descuento en lugar del tiempo cuando hay los dos: nada avisaría que se acaba.", "Nunca una pieza nueva ni colores fuera de los tokens para las marcas; nunca el descuento en verde, que ya dice «Hecho», ni el tiempo en añil, que se confunde con la acción.", "Nunca una horizontal chica de 120 con foto de 104: casi no se distingue de la destacada.", "Nunca una horizontal chica con el nombre en dos líneas: deja más aire abajo que arriba.", "Nunca una horizontal chica sin descripción: la descripción cabe en su tamaño.", "Nunca una horizontal destacada angostada para que asome la siguiente: de la descripción solo se ve la primera palabra.", "Nunca la acción con texto en la destacada o en la grande: se amontona y agrupa la descripción en un bloque.", "Nunca una descripción que pasa por encima de la acción: deja un espacio negativo extraño junto al botón."]
};
