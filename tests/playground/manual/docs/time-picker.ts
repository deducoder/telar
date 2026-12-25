import type { Docs } from './types';

/** The page of TimePicker: the field for a single time. The canvas does not draw it; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "time-picker",
			level: 2,
			title: "TimePicker",
			components: ["TimePicker"],
			blocks: [
				{ type: 'text', text: "Un campo que se toca y abre dos columnas, hora y minuto. Se deslizan con el dedo o con la rueda del mouse, y lo que queda en la banda del centro es lo elegido: el campo cambia al mismo tiempo. Un número que se toca va al centro." },
				{ type: 'demo', id: "time-picker", piece: "TimePicker" },
				{ type: 'rules', items: [
					"<b>Sale encima, sin empujar.</b> En una tableta o una computadora el panel aparece encima del contenido, a 8 del campo y con su mismo ancho.",
					"<b>El teléfono usa el suyo.</b> En un teléfono se abre el reloj del dispositivo, que la persona ya conoce.",
					"<b>Los minutos dan la vuelta.</b> Después del último minuto sigue el primero de la hora siguiente, y la hora avanza sola. Hacia atrás regresa.",
					"<b>Cerrar no borra.</b> Tocar fuera, Tab, Escape y Enter cierran el panel y conservan lo elegido.",
					"<b>También con el teclado.</b> Con el teclado, la flecha hacia abajo abre el panel. Dentro, las flechas de arriba y abajo mueven una fila y las de los lados cambian de columna.",
					"<b>Abrir no elige.</b> Con el campo vacío, el panel se abre en la hora actual, pero nada queda elegido hasta mover una columna o tocar un número."
				] },
			]
		},
		{
			id: "typed-and-12-hours",
			level: 2,
			title: "Typed and 12 hours",
			blocks: [
				{ type: 'text', text: "En una computadora la hora también se escribe, con o sin dos puntos y con o sin am o pm: <code>10:15</code>, <code>1015</code>, <code>5:20 pm</code>." },
				{ type: 'rules', items: [
					"<b>Con am o pm.</b> Con <code>hourCycle={12}</code> la hora lleva su am o pm, y una escrita sin él conserva el de la hora anterior.",
					"<b>Un solo formato al guardar.</b> Lo que recibe el producto es igual en las dos formas: <code>17:20</code>."
				] },
				{ type: 'demo', id: "typed-and-12-hours", piece: "TimePicker", caption: "En una computadora, escribe 6:45 y sal del campo: sigue siendo de la tarde." },
			]
		},
		{
			id: "step-and-limits",
			level: 2,
			title: "Step and limits",
			blocks: [
				{ type: 'text', text: "<code>step</code> es cada cuántos minutos se puede elegir. Con una primera hora (<code>min</code>) y una última (<code>max</code>), las columnas dan la vuelta entre ellas y los minutos no se pasan." },
				{ type: 'rules', items: [
					"<b>Puede cruzar la medianoche.</b> Si la última va antes de la primera, como de 18:00 a 02:00, el horario cruza la medianoche.",
					"<b>Pocas horas no dan vuelta.</b> Con menos de cinco horas, la columna tiene principio y fin.",
					"<b>Fuera de horario, lo dice.</b> Si se escribe una hora que no va, el campo la conserva y dice cuáles van, y su formulario no se envía."
				] },
				{ type: 'demo', id: "step-and-limits", piece: "TimePicker", caption: "La primera va de 09:00 a 18:00 cada 15 minutos; la segunda, de 09:00 a 12:00 cada 30." },
			]
		},
		{
			id: "error-and-optional",
			level: 2,
			title: "Error and optional",
			blocks: [
				{ type: 'text', text: "La etiqueta, la ayuda, el error y lo opcional se ven como en Field. Uno que se puede dejar vacío (<code>optional</code>) trae, cuando tiene una hora, un botón que la borra." },
				{ type: 'demo', id: "error-and-optional", piece: "TimePicker" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Elegir una hora", "TimePicker"], ["Pedir un inicio y un fin", "RangeField"], ["Elegir un día", "DatePicker"]] },
	rules: [
		"<b>Un campo para cada una.</b> Una fecha y una hora se piden con dos campos, uno junto al otro.",
		"<b>Etiqueta concreta.</b> La etiqueta dice de qué es la hora: «Hora de inicio», no «Hora».",
		"<b>Ofrece solo los minutos que sirven.</b> Si las visitas empiezan cada 15 minutos, usa <code>step={15}</code>."
	]
};
