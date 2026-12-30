import type { Docs } from './types';

/** The page of DatePicker: the field for a single day. The canvas does not draw it; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["DatePicker"],
			blocks: [
				{ type: 'text', text: "Un campo que se toca y abre un calendario. Al tocar un día, el campo lo muestra y el calendario se cierra." },
				{ type: 'try', id: "try-date-picker", piece: "DatePicker" },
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
				{ type: 'text', text: "Sin fecha, el formulario no se envía y el campo dice qué falta. El producto recibe el día con su año primero, como <code>2027-03-16</code>." },
				{ type: 'demo', id: "in-a-form", piece: "DatePicker" },
			]
		},
		{
			id: "with-a-time",
			level: 3,
			title: "With a time",
			blocks: [
				{ type: 'text', text: "Una fecha y una hora se piden con dos campos, uno junto al otro. Cada etiqueta dice de qué es." },
				{ type: 'demo', id: "with-a-time", piece: "DatePicker" },
			]
		},
		{
			id: "with-a-switch",
			level: 3,
			title: "With a switch",
			blocks: [
				{ type: 'text', text: "Una fecha que solo a veces hace falta sale al encender su interruptor." },
				{ type: 'demo', id: "with-a-switch", piece: "DatePicker" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. En un teléfono el campo es el del dispositivo, que no cambia al tocarlo. La etiqueta, la ayuda, el error y lo opcional se ven como en Field. Uno que se puede dejar vacío (<code>optional</code>) trae, cuando tiene una fecha, un botón que la borra." },
				{ type: 'state-table', id: "try-date-picker", piece: "DatePicker" },
			]
		},
		{
			id: "the-calendar",
			level: 2,
			title: "The calendar",
			blocks: [
				{ type: 'text', text: "Dónde sale y cómo se recorre." },
				{ type: 'rules', items: [
					"<b>Sale encima, sin empujar.</b> En una tableta o una computadora el calendario aparece encima del contenido, a 8 del campo, sin empujar lo demás. Dentro de una hoja, un panel o un diálogo sale encima, sin moverlos.",
					"<b>El teléfono usa el suyo.</b> En un teléfono se abre el del dispositivo, que la persona ya conoce.",
					"<b>Siempre seis semanas.</b> La semana empieza en lunes y siempre se ven seis, así el calendario no cambia de alto. Los días del mes de al lado salen en gris y también se pueden tocar.",
					"<b>Siempre se ve entero.</b> El calendario abre debajo del campo, o arriba si abajo no cabe. Si no cabe en ninguno de los dos, se pega a la orilla de la ventana y tapa parte del campo: siempre se ve entero y en la misma columna.",
					"<b>Hoy lleva un aro.</b> El día elegido va relleno.",
					"<b>También con el teclado.</b> Con el teclado, las flechas mueven por día y por semana, y Re Pág y Av Pág cambian de mes. Enter elige y Escape cierra sin cambiar nada."
				] },
			]
		},
		{
			id: "another-year",
			level: 2,
			title: "Another year",
			blocks: [
				{ type: 'text', text: "Para una fecha lejana, como un cumpleaños, se toca el nombre del mes y se elige el año, el mes y el día." },
				{ type: 'table', head: ["Lo que tocas", "Lo que sale"], rows: [["El nombre del mes", "20 años"], ["Un año", "Sus 12 meses"], ["Un mes", "Sus días"]] },
				{ type: 'text', text: "En una tableta o una computadora, toca «Mayo 1994» y busca otro año." },
				{ type: 'demo', id: "another-year", piece: "DatePicker" },
				{ type: 'rules', items: [
					"<b>El título también regresa.</b> Tocar el título otra vez regresa a los días sin cambiar nada.",
					"<b>Las flechas siguen al título.</b> Mueven lo que dice el título: un mes, un año o 20 años.",
					"<b>Buscar no cambia la fecha.</b> Elegir un año o un mes solo cambia lo que se ve. La fecha cambia al tocar un día.",
					"<b>Nada cambia de tamaño.</b> Los años y los meses ocupan el mismo alto que los días, y los botones de una misma cuadrícula miden igual."
				] },
			]
		},
		{
			id: "limits",
			level: 2,
			title: "Limits",
			blocks: [
				{ type: 'text', text: "Con un primer día (<code>min</code>) o un último (<code>max</code>), los que quedan fuera se ven tenues y no se pueden elegir. Si la fecha ya venía fuera, el campo la conserva y lo dice al salir, con el texto del producto (<code>invalidText</code>). Mientras tanto su formulario no se envía." },
				{ type: 'demo', id: "limits", piece: "DatePicker" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Elegir un día", "DatePicker"], ["Elegir una hora", "TimePicker"], ["Pedir un inicio y un fin", "RangeField"], ["Escribir algo en una línea", "Field"]] },
	rules: [
		"<b>Sin fecha inventada.</b> Sin fecha, el campo dice qué hacer: «Elige un día». No propone una que la persona no eligió.",
		"<b>Etiqueta concreta.</b> La etiqueta dice de qué es la fecha: «Cumpleaños», no «Fecha».",
		"<b>El mes, en letras.</b> La fecha elegida se escribe completa, con su mes en letras: «5 de mayo de 2031»."
	]
};
