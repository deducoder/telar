import type { Docs } from './types';

/** The page of RangeField: the field for any period. The canvas does not draw it; here it has its own page. */
export const docs: Docs = {
	import: "import RangeField from 'telar/components/RangeField.svelte';",
	sections: [
		{
			id: "range-field",
			level: 2,
			title: "RangeField",
			blocks: [
				{ type: 'text', text: "Pide un inicio y un fin (<code>RangeField</code>): un horario, una vigencia de fechas o una cantidad. Es el mismo componente para los tres; el producto elige el tipo de dato (<code>type</code>: <code>time</code>, <code>date</code> o <code>number</code>) y el ícono. La fecha y la hora se ven como las escribe el sistema y, al tocarlas, abren su selector. Si el fin va antes del inicio, el mismo error, sin importar el tipo; un fin igual al inicio es válido." },
				{ type: 'demo', id: "range-field", piece: "RangeField", caption: "Horario, vigencia, vigencia invertida, cantidad, una fecha sola y, en el ancho de un teléfono de 320, la vigencia sin ícono." },
				{ type: 'text', text: "Una regla que solo el producto sabe, como dos turnos que se enciman, la marca él con <code>invalid</code> y su mensaje: los dos campos quedan en rojo y el mensaje va en una línea debajo, con el mismo aspecto que el rango invertido, y gana sobre él. Al quitarlo, los campos vuelven a la normalidad. Con <code>startName</code> y <code>endName</code>, el inicio y el final viajan con su formulario, también sin JavaScript." },
				{ type: 'demo', id: "range-field-overlap", piece: "RangeField", caption: "Dos turnos que se enciman: el producto marca el segundo." },
				{ type: 'text', text: "Si el rango se puede quitar, «Quitar» va en la línea de su etiqueta, a la derecha (<code>t-label-row</code>): es una terciaria de 36, centrada con la etiqueta, y su caja, la de su fondo al presionar, termina en el borde del campo. La línea mide lo mismo que sin ella y el campo baja 4, así el fondo nunca lo toca. En pantalla dice solo «Quitar», porque la etiqueta ya dice qué quita; el lector de pantalla oye también la etiqueta (<code>aria-label=\"Quitar turno de la mañana\"</code>)." },
				{ type: 'demo', id: "range-field-remove", piece: "RangeField", caption: "Dos turnos que se pueden quitar." },
				{ type: 'rules', items: ["El producto elige el tipo de dato y el ícono; <code>RangeField</code> no cambia.", "En un teléfono de 320 de ancho, el rango de fechas o de horas va sin ícono: con él la fecha no cabe.", "Un solo día se pide con <code>DatePicker</code>, que tiene su propia página, y una sola hora con <code>TimePicker</code>. No hay DateField.", "<code>RangeField</code> solo marca un fin antes del inicio. Si el producto necesita otra regla, como un fin estrictamente después del inicio, la valida él y la marca con <code>invalid</code>."] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Pedir un inicio y un fin", "RangeField"], ["Elegir un día", "DatePicker"], ["Elegir una hora", "TimePicker"]] }
};
