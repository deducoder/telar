import type { Docs } from './types';

/** The page of QrCode: a text or a link as a QR, on its own. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["QrCode"],
			blocks: [
				{ type: 'text', text: "Convierte un texto o un enlace (<code>value</code>) en un QR que se puede escanear. Lee bien los acentos, la ñ y los emojis. Sin nada que mostrar, no dibuja nada." },
				{ type: 'try', id: "try-qr-code", piece: "QrCode" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde va, junto a otras piezas." }]
		},
		{
			id: "with-a-caption",
			level: 3,
			title: "With a caption",
			blocks: [
				{ type: 'text', text: "La leyenda dice qué pasa al escanear el QR y va debajo, a 12." },
				{ type: 'demo', id: "with-a-caption", piece: "QrCode" },
			]
		},
		{
			id: "in-a-grid",
			level: 3,
			title: "In a grid",
			blocks: [
				{ type: 'text', text: "Varios QR para imprimir juntos, cada uno con su nombre debajo." },
				{ type: 'demo', id: "in-a-grid", piece: "QrCode" },
			]
		},
		{
			id: "with-a-written-code",
			level: 3,
			title: "With a written code",
			blocks: [
				{ type: 'text', text: "Un código que también se dicta o se copia va escrito, con un <code>CopyButton</code>." },
				{ type: 'demo', id: "with-a-written-code", piece: "QrCode" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "El QR no responde al toque y se ve igual en claro y en oscuro." },
				{ type: 'state-table', id: "try-qr-code", piece: "QrCode" },
			]
		},
		{
			id: "size",
			level: 2,
			title: "Size",
			blocks: [
				{ type: 'text', text: "El QR tiene dos tamaños." },
				{ type: 'table', head: ["Tamaño", "Lado"], rows: [["Normal", "200"], ["Chico (<code>size=\"small\"</code>)", "160"]] },
				{ type: 'rules', items: [
					"<b>En rejilla, la chica.</b> Para varios QR en rejilla, como imprimir todos: la chica (<code>size=\"small\"</code>), de 160 por fuera con 12 adentro, el mismo radio y el mismo contorno; dos por renglón con 16 entre ellas en un teléfono de 390."
				] },
			]
		},
		{
			id: "long-texts",
			level: 2,
			title: "Long texts",
			blocks: [
				{ type: 'text', text: "Entre más largo es el texto, más chicos son los cuadritos del QR y más trabajo le cuesta a la cámara. La tabla dice cuántas letras caben." },
				{ type: 'table', head: ["Corrección", "Normal, 200", "Chico, 160"], rows: [["L", "230 letras", "154 letras"], ["M", "180 letras", "122 letras"], ["Q", "130 letras", "86 letras"], ["H", "98 letras", "64 letras"]] },
				{ type: 'rules', items: [
					"<b>Cuadritos que la cámara lee.</b> Con las letras de la tabla, cada cuadrito mide al menos 3 px.",
					"<b>Una ñ cuenta doble o más.</b> Una letra con acento, una ñ o un emoji ocupan lo de dos o más.",
					"<b>Más largo, con un enlace.</b> Hasta 180 letras en el normal, con la corrección M. Para algo más largo, usa un enlace corto que lleve ahí.",
					"<b>Lo que no cabe, no sale.</b> Un texto que no cabe en ningún QR no dibuja nada: qué decirle a la persona es del producto."
				] },
				{ type: 'text', text: "Escribe otro texto, cambia la corrección o el tamaño. El campo recorta lo que pasa de las letras de Long texts." },
				{ type: 'demo', id: "qr-code", piece: "QrCode" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Que alguien abra un enlace o lea un texto con su cámara", "QrCode"], ["Mostrar un código que también se dicta o se copia", "QrCode, con el código escrito y un CopyButton"]] },
	rules: [
		"<b>Siempre oscuro sobre claro.</b> El QR va en una teja clara de 200 con radio 16 y 16 de zona quieta, oscuro sobre claro en los dos modos: un lector no lee un QR invertido. Es la única excepción a la paridad. En claro, la teja lleva un borde de line.",
		"<b>Que se oiga para qué es.</b> Di en <code>label</code> a dónde lleva o para qué es: lo oye quien usa un lector de pantalla.",
		"<b>M en pantalla, H impreso.</b> La corrección (<code>correction</code>) dice cuánto puede estar rayado o tapado sin dejar de leerse. En una pantalla basta M; para imprimir en algo que se maltrata, usa H.",
		"<b>Telar no pone la leyenda.</b> La escribe el producto: la pieza solo dibuja el QR."
	]
};
