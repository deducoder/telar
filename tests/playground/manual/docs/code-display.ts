import type { Docs } from './types';

/** The page of the board 07b Code display variants: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "code-display",
			level: 2,
			title: "Code display",
			components: ["CodeDisplay"],
			blocks: [
				{ type: 'text', text: "Un código corto que la persona muestra, dicta, copia o deja escanear para identificar algo. Se ve igual en cualquier etapa: lo que cambia es el título de arriba, no la pieza. El QR es ilustrativo." },
				{ type: 'text', text: "<code>CodeDisplay</code> se quita en la v0.16.0: usa <code>QrCode</code> y <code>CopyButton</code>, que tienen su página. Mientras tanto funciona igual." },
				{ type: 'demo', id: "code-display", piece: "CodeDisplay" },
				{ type: 'rules', items: [
					"<b>Una sola forma en todas las etapas.</b> QR arriba y código debajo, con el mismo tamaño. La persona encuentra su código siempre en el mismo lugar.",
					"<b>Siempre en su placa.</b> El QR va en su placa de 200. Cómo es la placa lo dice la página QR code.",
					"<b>Grande y con copiar.</b> El código va en mono, 500, 32, con 0.2em entre letras, y a su lado el botón de copiar en plain. Debajo, una línea en muted que dice para qué sirve.",
					"<b>Cortos y fáciles de dictar.</b> Códigos de 4 a 6 caracteres, en mayúsculas y sin caracteres que se confunden al dictarlos (0 y O, 1 e I).",
					"<b>Nunca solo en el QR.</b> El código siempre está en texto, no solo en el QR, y se anuncia letra por letra. Copiar confirma con un toast.",
					"<b>La compacta, de cerca.</b> Compact para filas y tarjetas: QR de 64 y código en 24, con copiar. No es para escanear de lejos: lleva a la pantalla completa."
				] },
			]
		},
		{
			id: "code-display-in-a-box",
			level: 2,
			title: "Code display in a box",
			blocks: [
				{ type: 'text', text: "Cuando el código pertenece a un objeto con progreso (una tarjeta de sellos), el Code display lo encierra todo en una caja: lo que es, el progreso suelto, el QR y el código. Un solo objeto, sin grupo aparte." },
				{ type: 'text', text: "La tarjeta de recompensa (<code>CodeDisplay</code> con <code>title</code>) se quita en la v0.16.0. Mientras tanto funciona igual." },
			]
		},
		{
			id: "4-of-10",
			level: 3,
			title: "4 of 10",
			blocks: [
				{ type: 'demo', id: "4-of-10", piece: "CodeDisplay" },
			]
		},
		{
			id: "ready",
			level: 3,
			title: "Ready",
			blocks: [
				{ type: 'demo', id: "ready", piece: "CodeDisplay" },
			]
		},
		{
			id: "paused",
			level: 3,
			title: "Paused",
			blocks: [
				{ type: 'demo', id: "paused", piece: "CodeDisplay" },
			]
		},
		{
			id: "without-a-code",
			level: 3,
			title: "Without a code",
			components: ["StampCard"],
			blocks: [
				{ type: 'text', text: "Donde no hay nada que escanear, la misma caja va sin QR y sin código (<code>StampCard</code>): el título, el avance y los sellos, para leer cómo va la tarjeta, o cómo será antes de tenerla. Se ve igual que la otra." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["De los sellos al borde de abajo", "24"], ["Círculo del logotipo", "48"]] },
				{ type: 'rules', items: [
					"<b>Una sola a la vez.</b> Donde la persona muestra su código, va la tarjeta con el QR y el código; nunca las dos juntas."
				] },
				{ type: 'text', text: "El logotipo del negocio va arriba del título, en un círculo que llena; sin él, la tarjeta va igual." },
				{ type: 'rules', items: [
					"<b>El círculo siempre se lee.</b> Donde el logotipo es transparente se ve el fondo de la página, así el círculo se lee sobre la tarjeta.",
					"<b>Se oye de quién es.</b> <code>alt</code> es el nombre del negocio: el título es el del premio, y sin él un lector de pantalla no diría de quién es la tarjeta.",
					"<b>Igual con código.</b> La tarjeta con código (<code>CodeDisplay</code>) lo lleva igual."
				] },
				{ type: 'text', text: "<code>StampCard</code> se quita en la v0.16.0. Mientras tanto funciona igual." },
				{ type: 'demo', id: "without-a-code", piece: "CodeDisplay" },
			]
		},
		{
			id: "wallet-button",
			level: 3,
			title: "Wallet button",
			components: ["WalletButton"],
			blocks: [
				{ type: 'text', text: "WalletButton: la acción secundaria de la tarjeta cuando el producto la guarda en Google Wallet." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["Alto", "48"], ["Ancho", "Según su imagen"], ["Lugar", "Centrado a 16 bajo la caja"]] },
				{ type: 'rules', items: [
					"<b>El botón oficial, sin cambios.</b> Es una excepción con nombre, como las marcas de redes: va el botón oficial de Google tal cual (forma, color, logotipo y texto en el idioma de la persona), nunca un t-btn ni el acento.",
					"<b>Las imágenes, del producto.</b> Telar no trae los archivos de Google: el producto pasa la imagen oficial, clara y oscura, por idioma, y el componente elige según el tema y el idioma.",
					"<b>Se llama como se lee.</b> Es un enlace, y su nombre accesible es el texto del botón.",
					"<b>Solo si se puede usar.</b> Mientras la función esté apagada en el producto (por ejemplo, sin verificar con Google), no se pinta y no deja hueco. Solo donde Google Wallet existe."
				] },
				{ type: 'text', text: "<code>WalletButton</code> se quita en la v0.16.0. Mientras tanto funciona igual." },
				{ type: 'demo', id: "wallet-button", piece: "WalletButton" },
			]
		},
	],
	rules: [
		"<b>Dos por renglón.</b> La rejilla de placas chicas de QR es t-qrgrid: cada placa chica va en un figure con su nombre en un figcaption, a 8 debajo de ella y centrado (15/22); quedan dos por renglón, a 16 entre ellas y centradas, y la que queda sola en el último renglón va al centro.",
		"<b>Una caja, todo centrado.</b> Variante de Code display (07 Feedback), .t-code--card: caja en surface-alt con el radio de tarjeta, 24 arriba y abajo, 16 a los lados, todo centrado. El QR (200) y el código (32) no cambian: solo se suma lo que va arriba.",
		"<b>Qué es y cuánto falta.</b> Encabezado: lo que es, como título (sans 500, 16/24), y debajo el progreso en palabras (15/22, muted, cifras tabulares): \"4 de 10 · te faltan 6\".",
		"<b>Cinco por renglón.</b> Sellos sueltos dentro de la caja, sin grupo: cinco columnas iguales con 16 entre ellas y entre renglones, 12 arriba y abajo. El círculo sale del ancho y nunca baja de 44.",
		"<b>Cada sello dice su estado.</b> Sellado: acento con check. Por sellar: el número en muted sobre surface. El último es el regalo: icono redeem con anillo de acento, lleno al completarse.",
		"<b>El título lo celebra.</b> Completo: el título cambia (\"¡Tu regalo está listo!\") y el regalo se llena; nada más se mueve.",
		"<b>La pausa, en su línea.</b> En pausa: sin aviso aparte. La línea bajo el título lo dice en color de texto y 500, como \"· lleno\" en los medidores. La acción de abajo no sale.",
		"<b>Se lee como un todo.</b> El grupo de sellos se anuncia como \"4 de 10 sellos\", no círculo por círculo.",
		"<b>Una acción, en hoja expandida.</b> Va en una hoja expandida (05b) con una sola acción secundaria abajo, si la hay (como WalletButton). En 360 × 760 cabe sin desplazar sin el botón; con WalletButton la hoja se desplaza unos 20 px y el QR no se recorta."
	]
};
