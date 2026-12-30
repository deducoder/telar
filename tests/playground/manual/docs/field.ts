import type { Docs } from './types';

/** The page of Field: the one field for what is typed in one line. The canvas draws it inside its board of inputs; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Field"],
			blocks: [
				{ type: 'text', text: "Etiqueta arriba, campo del mismo alto que un botón y ayuda abajo, en una sola pieza." },
				{ type: 'try', id: "try-field", piece: "Field" },
				{ type: 'rules', items: [
					"<b>Dice si es opcional.</b> Si se puede dejar vacío, lo dice junto a su nombre (<code>optional</code>).",
					"<b>Dice cuánto cabe.</b> Si tiene un máximo, dice cuántos caracteres van (<code>count</code>).",
					"<b>El error ayuda a arreglarlo.</b> Cambia el borde y dice cómo arreglarlo."
				] },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [
				{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." },
			]
		},
		{
			id: "in-a-form",
			level: 3,
			title: "In a form",
			blocks: [
				{ type: 'text', text: "Al guardar, cada campo dice qué le falta. El que no se puede cambiar lo explica en su ayuda." },
				{ type: 'demo', id: "in-a-form", piece: "Field" },
			]
		},
		{
			id: "answers",
			level: 3,
			title: "Answers",
			blocks: [
				{ type: 'text', text: "El producto revisa el código y contesta en el lugar de la ayuda. «MURAL-27» sirve; cualquier otro código no existe." },
				{ type: 'demo', id: "answers", piece: "Field" },
			]
		},
		{
			id: "password-and-search",
			level: 3,
			title: "Password and search",
			blocks: [
				{ type: 'text', text: "El ojo dibuja lo que hará al tocarlo, y el cursor se queda en su lugar. Una contraseña a la vista vuelve a ocultarse al enviar. Una búsqueda con texto muestra el botón que lo borra." },
				{ type: 'demo', id: "password-and-search", piece: "Field" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. El campo enfoca con su borde." },
				{ type: 'state-table', id: "try-field", piece: "Field" },
				{ type: 'text', text: "La respuesta ocupa el lugar de la ayuda, con el símbolo y el tono de su estado, y un lector de pantalla la oye. Si hay varias, gana el error (<code>error</code>), luego lo que se revisa (<code>checking</code>) y luego el éxito (<code>success</code>), que se quita al volver a escribir." },
			]
		},
		{
			id: "types",
			level: 2,
			title: "Types",
			blocks: [
				{ type: 'text', text: "El tipo (<code>type</code>) trae el teclado, el formato y lo que va dentro. Prueba cada uno arriba, en Tipo." },
				{ type: 'table', head: ["Tipo", "Teclado", "Qué trae"], rows: [["text", "De letras", "Nada más"], ["email", "Con @", "Tu correo, si el teléfono lo tiene guardado"], ["url", "Con diagonal y punto", "Nada más"], ["tel", "De teléfono", "Tu número, si el teléfono lo tiene guardado"], ["number", "De números", "Comas en los miles: 12,500"], ["money", "De números con punto", "El signo de la moneda al inicio, comas y centavos: 1,250.00"], ["percent", "De números", "El signo % al final"], ["password", "De letras", "Un ojo que la muestra y la oculta"], ["search", "De búsqueda", "Una lupa al inicio y, con texto, un botón que lo borra"]] },
			]
		},
		{
			id: "start-and-end",
			level: 2,
			title: "Start and end",
			blocks: [
				{ type: 'text', text: "Lo que la caja lleva a los lados de lo que se escribe." },
				{ type: 'table', head: ["Lugar", "Qué lleva"], rows: [["Al inicio", "Un icono que ilustra el dato (<code>icon</code>) o un prefijo (<code>prefix</code>)"], ["Al final", "Una unidad (<code>suffix</code>) o un solo botón que hace algo y se toca en 44 (<code>action</code>)"]] },
				{ type: 'rules', items: [
					"<b>Lo escrito no se encima.</b> El espacio del inicio se ajusta al ancho de su icono o su prefijo."
				] },
				{ type: 'demo', id: "start-and-end", piece: "Field" },
			]
		},
		{
			id: "numbers",
			level: 2,
			title: "Numbers",
			blocks: [
				{ type: 'text', text: "Un número, un monto o un porcentaje no acepta letras ni cambia con la rueda del mouse, y se puede pegar «$1,250»." },
				{ type: 'text', text: "Su formato sale al dejar el campo. Prueba «20» personas, un precio de «12.345» o pegar «$1,250»." },
				{ type: 'demo', id: "numbers", piece: "Field" },
				{ type: 'rules', items: [
					"<b>El producto recibe un número.</b> No un texto: 15 es 15 %.",
					"<b>Nunca corrige por su cuenta.</b> Si tiene más decimales de los que admite, está fuera de rango o no se puede leer, el campo lo dice al salir y nunca lo redondea; el texto lo da el producto (<code>invalidText</code>). Mientras tanto su formulario no se envía.",
					"<b>La moneda, solo si hay varias.</b> La clave de la moneda (<code>showCurrency</code>) va solo donde hay más de una.",
					"<b>De uno en uno, otra pieza.</b> Una cantidad chica que se ajusta de uno en uno va con Stepper."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Escribir algo en una línea", "Field"], ["Escribir varias líneas", "TextArea"], ["Escribir un código de largo fijo", "CodeInput"], ["Ajustar una cantidad chica de uno en uno", "Stepper"], ["Elegir un día", "DatePicker"], ["Elegir una hora", "TimePicker"], ["Encontrar una opción entre decenas o cientos", "Autocomplete"], ["Pedir un inicio y un fin", "RangeField"]] },
	rules: [
		"<b>Toda entrada tiene etiqueta visible.</b> El placeholder da un ejemplo, no reemplaza la etiqueta.",
		"<b>Sin regaños antes de tiempo.</b> El error aparece al salir del campo o al enviar, nunca mientras se escribe la primera vez.",
		"<b>El error enseña a corregir.</b> El mensaje de error dice qué falta y cómo seguir, en una línea.",
		"<b>El fondo sigue al nivel.</b> Dentro de un grupo o tarjeta (nivel 1) el campo pasa a surface; dentro de un nivel 2, a surface-inset.",
		"<b>El teclado sigue al dato.</b> Numérico para montos y cantidades, correo para correos.",
		"<b>Izquierda ilustra.</b> Icono de 20 en <code>text-muted</code>, decorativo y sin toque (buscar, horario, fecha, teléfono), o un prefijo como <code>$</code>. Solo cuando ayuda a reconocer el dato de un vistazo; nombre, correo y notas no llevan.",
		"<b>Derecha actúa.</b> Botón de icono con área de 44 y <code>aria-label</code> (mostrar contraseña, borrar, escanear). Una unidad de texto al final (min, kg) es la única excepción.",
		"<b>Uno por lado.</b> Un elemento por lado como máximo, y nunca cambian de lado.",
		"<b>Llenar bien no es éxito.</b> El éxito es solo para lo que se comprobó y la persona no podía saber, como un código que sirve. Un campo bien llenado no se pone verde.",
		"<b>Un panel es otra pieza.</b> Lo que abre un panel, como una fecha, no es un Field: es su propia pieza.",
		"<b>Mide lo mismo que un botón.</b> 48 en un teléfono y 40 en una computadora con ratón. Para una barra de herramientas o los filtros de una tabla, <code>small</code> lo deja en 32 (<code>t-field--small</code>), solo en computadora: con el dedo sigue en 48."
	]
};
