import type { Docs } from './types';

/** The page of FileUpload: to choose documents and photos that the product uploads, and to frame a round photo. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["FileUpload"],
			blocks: [
				{ type: 'text', text: "Un campo que elige archivos, revisa que se acepten y muestra cómo va cada uno. Pruébalo con uno tuyo: aquí nada se sube, el avance es de ejemplo. En una computadora también puedes soltarlo encima." },
				{ type: 'try', id: "try-file-upload", piece: "FileUpload" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." }]
		},
		{
			id: "in-a-form",
			level: 3,
			title: "In a form",
			blocks: [
				{ type: 'text', text: "Con <code>name</code>, los archivos viajan con lo demás al enviar, también sin JavaScript. Con <code>max</code>, el botón se va cuando ya están todos y vuelve al quitar uno." },
				{ type: 'demo', id: "in-a-form", piece: "FileUpload" },
			]
		},
		{
			id: "photos-in-a-grid",
			level: 3,
			title: "Photos in a grid",
			blocks: [
				{ type: 'text', text: "Las fotos se reconocen al verlas, sin leer su nombre. Con <code>dropzone</code>, el lugar para agregar otra es un cuadro más." },
				{ type: 'demo', id: "photos-in-a-grid", piece: "FileUpload" },
			]
		},
		{
			id: "profile-photo",
			level: 3,
			title: "Profile photo",
			blocks: [
				{ type: 'text', text: "Una sola foto, con <code>photo</code>, y redonda porque así se va a ver. Al tocarla se elige otra o se quita, y la nueva se encuadra antes de entrar." },
				{ type: 'demo', id: "profile-photo", piece: "FileUpload" },
			]
		},
		{
			id: "in-a-row",
			level: 3,
			title: "In a row",
			blocks: [
				{ type: 'text', text: "Con <code>compact</code> es un solo botón al final de la fila. Qué falta y qué falló lo dice la fila, debajo del nombre." },
				{ type: 'demo', id: "in-a-row", piece: "FileUpload" },
			]
		},
		{
			id: "in-a-message",
			level: 3,
			title: "In a message",
			blocks: [
				{ type: 'text', text: "El mismo botón, con un clip en <code>icon</code>, junto a lo que se escribe." },
				{ type: 'demo', id: "in-a-message", piece: "FileUpload" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. El contorno al arrastrar encima solo sale con ratón." },
				{ type: 'state-table', id: "try-file-upload", piece: "FileUpload" }
			]
		},
		{
			id: "framing-a-round-photo",
			level: 2,
			title: "Framing a round photo",
			components: ["CropFrame"],
			blocks: [
				{ type: 'text', text: "Una foto redonda se recorta por sus lados para llenar el círculo. El círculo es lo que se usa." },
				{ type: 'try', id: "try-crop-frame", piece: "CropFrame" },
				{ type: 'rules', items: [
					"<b>La persona elige qué queda.</b> Con <code>shape=\"round\"</code> y <code>crop</code>, al elegir una foto se abre el marco, en una hoja en un teléfono y en un diálogo en una tableta o una computadora, donde la foto llega centrada y llenando el círculo y lo que queda fuera se ve bajo el velo.",
					"<b>Con dedos, teclado o botones.</b> La mueve arrastrándola, o con las flechas, y la acerca con dos dedos o con los botones, entre llenar el círculo y cuatro veces ese tamaño.",
					"<b>El círculo siempre se llena.</b> Nunca queda un hueco dentro del círculo.",
					"<b>Cerrar no cambia la foto.</b> El botón que termina usa la foto como se ve; cerrar conserva la que había.",
					"<b>El zoom tiene límites.</b> En el tamaño mínimo el botón de alejar está deshabilitado, y en el máximo el de acercar.",
					"<b>También sin JavaScript.</b> Sin JavaScript la foto viaja entera con su formulario y se muestra recortada al centro.",
					"<b>La hoja no se pierde.</b> Dentro de una hoja, en un teléfono, el marco es una pantalla más de ella: se regresa con la flecha y la hoja conserva lo escrito.",
					"<b>Lo que no se dibuja, fuera.</b> Un archivo que el navegador no puede dibujar no se encuadra: la carga dice que no se acepta.",
					"<b>Solo lo redondo se encuadra.</b> Solo para una foto que se muestra en un círculo: un cuadro que no es redondo no se encuadra."
				] },
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Subir documentos o fotos", "FileUpload"], ["Subir uno en una fila, una barra o un mensaje", "FileUpload con compact"], ["Mostrar la foto de una persona, sin cambiarla", "Avatar"], ["Encuadrar una foto en un paso propio del producto", "CropFrame"]] },
	rules: [
		"<b>Di antes qué se acepta.</b> Tipos y peso van en la ayuda, no solo en el error.",
		"<b>El nombre se corta en medio.</b> El final queda a la vista, porque ahí está el tipo.",
		"<b>Barra o anillo, según el lugar.</b> En un renglón va la barra; en un cuadro, el anillo. Nunca los dos juntos.",
		"<b>La forma sigue a donde se ve.</b> Redonda si después sale en un <code>Avatar</code>; cuadrada si sale en una tarjeta.",
		"<b>Solo un botón, y es redondo.</b> Con <code>compact</code> solo es cuadrado si lleva <code>photo</code>, porque ahí muestra una foto que en su lugar final va cuadrada.",
		"<b>Lo que falló, a un lado.</b> Con <code>compact</code> no cabe letra, y un ícono rojo solo no explica qué pasó: lo dice el producto.",
		"<b>Uno que falla no detiene nada.</b> Los demás siguen, y cada uno se reintenta solo.",
		"<b>Arrastrar es un atajo.</b> Nunca la única forma: en el teléfono no existe.",
		"<b>El producto sube.</b> Telar elige, revisa y dibuja; no manda nada a ningún lado."
	]
};
