import type { Docs } from './types';

/** The page of RangeField: the field for any period. The canvas does not draw it; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["RangeField"],
			blocks: [
				{ type: 'text', text: "Pide un inicio y un fin en un solo campo de dos cajas. El producto dice qué dato es (<code>type</code>) y cada caja se comporta como ese dato: trae su ícono o su signo, su formato y lo que abre." },
				{ type: 'try', id: "try-range-field", piece: "RangeField" },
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
				{ type: 'text', text: "El producto recibe el inicio y el fin por separado. Con el fin antes del inicio, el formulario dice qué corregir y no envía nada." },
				{ type: 'demo', id: "in-a-form", piece: "RangeField" },
			]
		},
		{
			id: "in-a-filter",
			level: 3,
			title: "In a filter",
			blocks: [
				{ type: 'text', text: "Para dejar solo lo que está entre dos precios. Una caja vacía no pone límite de ese lado." },
				{ type: 'demo', id: "in-a-filter", piece: "RangeField" },
			]
		},
		{
			id: "with-days",
			level: 3,
			title: "With days",
			blocks: [
				{ type: 'text', text: "Un horario de la semana: primero los días y luego de qué hora a qué hora." },
				{ type: 'demo', id: "with-days", piece: "RangeField" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. El foco va en una caja; el error, en las dos o solo en la que tiene algo que no va." },
				{ type: 'state-table', id: "try-range-field", piece: "RangeField" },
			]
		},
		{
			id: "the-boxes",
			level: 2,
			title: "The boxes",
			blocks: [
				{ type: 'text', text: "Qué abre cada caja y qué se dice de las dos." },
				{ type: 'rules', items: [
					"<b>El teléfono usa el suyo.</b> En una fecha (<code>date</code>) y en una hora (<code>time</code>), un teléfono abre el calendario o el reloj del dispositivo.",
					"<b>En pantalla grande, encima.</b> En una tableta o una computadora salen los de Telar, encima del contenido y bajo la caja que se tocó.",
					"<b>Un campo, no dos.</b> El nombre, la ayuda y el error van una sola vez para las dos cajas. Un lector de pantalla oye además el nombre de cada una (<code>startLabel</code> y <code>endLabel</code>).",
					"<b>Un solo dato, otra pieza.</b> Un solo día se pide con <code>DatePicker</code>, que tiene su propia página, y una sola hora con <code>TimePicker</code>. No hay DateField.",
					"<b>Un horario no cruza la medianoche.</b> De 18:00 a 02:00 es un error.",
					"<b>Sin ícono si no cabe.</b> En un teléfono de 320 de ancho, una fecha va sin su ícono: con él no cabe."
				] },
			]
		},
		{
			id: "numbers",
			level: 2,
			title: "Numbers",
			blocks: [
				{ type: 'text', text: "Un número (<code>number</code>), un monto (<code>money</code>) o un porcentaje (<code>percent</code>) se escribe, y al salir de la caja toma su formato: «12500» queda como «12,500»." },
				{ type: 'rules', items: [
					"<b>El formato solo se ve.</b> El producto recibe el número, sin comas ni signo."
				] },
				{ type: 'text', text: "Escribe un descuento de 120 y sal de la caja." },
				{ type: 'demo', id: "range-field-numbers", piece: "RangeField" },
			]
		},
		{
			id: "quantity",
			level: 2,
			title: "Quantity",
			blocks: [
				{ type: 'text', text: "Una cantidad chica (<code>quantity</code>) se ajusta con el menos y el más, y también se escribe." },
				{ type: 'rules', items: [
					"<b>No deja pasar el límite.</b> Se apaga el botón que pasaría el inicio del fin, o un número de los límites (<code>min</code> y <code>max</code>).",
					"<b>Revisa al salir.</b> Lo que se escribe se revisa al salir de la caja: si no va, lo dice y no cambia el número."
				] },
				{ type: 'text', text: "Escribe en la primera caja un número mayor que el de la segunda, o uno fuera de los límites, y sal de ella." },
				{ type: 'demo', id: "range-field-quantity", piece: "RangeField" },
			]
		},
		{
			id: "error-and-optional",
			level: 2,
			title: "Error and optional",
			blocks: [
				{ type: 'text', text: "Un fin antes del inicio es un error en cualquier tipo, y las dos cajas quedan en rojo; un fin igual al inicio es válido. Si solo una caja tiene algo que no va, solo ella queda en rojo." },
				{ type: 'rules', items: [
					"<b>Dos mensajes distintos.</b> El texto lo da el producto: <code>error</code> para el periodo e <code>invalidText</code> para una caja.",
					"<b>Lo opcional se borra.</b> En una fecha o una hora que se puede dejar vacía (<code>optional</code>), cada caja trae un botón que la borra; en un teléfono no sale."
				] },
				{ type: 'text', text: "El fin antes del inicio, un día fuera de los límites, uno opcional y uno que no se puede cambiar." },
				{ type: 'demo', id: "range-field-error", piece: "RangeField" },
				{ type: 'text', text: "Una regla que solo el producto sabe, como dos turnos que se enciman, la marca él con <code>invalid</code> y su mensaje: las dos cajas quedan en rojo y el mensaje gana sobre los demás. Al quitarlo, vuelven a la normalidad." },
				{ type: 'text', text: "Dos turnos que se enciman: el producto marca el segundo." },
				{ type: 'demo', id: "range-field-overlap", piece: "RangeField" },
				{ type: 'rules', items: [
					"<b>Las demás reglas, del producto.</b> <code>RangeField</code> solo marca un fin antes del inicio y lo que queda fuera de <code>min</code> y <code>max</code>. Si el producto necesita otra regla, como un fin estrictamente después del inicio, la valida él y la marca con <code>invalid</code>."
				] },
			]
		},
		{
			id: "with-an-action",
			level: 2,
			title: "With an action",
			blocks: [
				{ type: 'text', text: "Si el rango se puede quitar, «Quitar» va en la línea de su etiqueta, a la derecha (<code>t-label-row</code>)." },
				{ type: 'table', head: ["Qué", "Cuánto"], rows: [["El botón «Quitar»", "Terciaria de 36, centrada con la etiqueta"], ["Su caja, la de su fondo al presionar", "Termina en el borde del campo"], ["La línea de la etiqueta", "Lo mismo que sin el botón"], ["El campo", "Baja 4, así el fondo nunca lo toca"]] },
				{ type: 'rules', items: [
					"<b>La línea la escribe el producto.</b> Con <code>labelledby</code> le dice al campo cuál es su nombre.",
					"<b>Lo que se quita se oye.</b> En pantalla dice solo «Quitar», porque la etiqueta ya dice qué quita; el lector de pantalla oye también la etiqueta (<code>aria-label=\"Quitar turno de la mañana\"</code>)."
				] },
				{ type: 'text', text: "Dos turnos que se pueden quitar." },
				{ type: 'demo', id: "range-field-remove", piece: "RangeField" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Pedir un inicio y un fin", "RangeField"], ["Elegir un día", "DatePicker"], ["Elegir una hora", "TimePicker"], ["Elegir un rango por sentido, sin importar el número exacto", "Slider con range"], ["Escribir un solo número", "Field"], ["Ajustar una cantidad chica de uno en uno", "Stepper"]] },
	rules: [
		"<b>Etiqueta concreta.</b> El nombre dice de qué es el periodo: «Vigencia», no «Fechas».",
		"<b>El error habla del dato.</b> El error dice qué corregir con las palabras del dato: «El mínimo no puede pasar del máximo.»"
	]
};
