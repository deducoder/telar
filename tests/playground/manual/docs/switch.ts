import type { Docs } from './types';

/** The page of Switch: something that turns on or off when it is touched. The canvas draws it inside its board of selection; here the component has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Switch"],
			blocks: [
				{ type: 'text', text: "Va en una línea dentro de un grupo (<code>t-group</code>), solo o con otros. Toda la línea se toca y el cambio aplica en el momento. Su ayuda es la segunda línea (<code>detail</code>): dice qué hace o por qué no se puede tocar." },
				{ type: 'try', id: "try-switch", piece: "Switch" },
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
			id: "in-a-group",
			level: 3,
			title: "In a group",
			blocks: [
				{ type: 'text', text: "Los de un mismo tema van juntos, y cada uno aplica por su cuenta." },
				{ type: 'demo', id: "in-a-group", piece: "Switch" },
			]
		},
		{
			id: "in-a-detail",
			level: 3,
			title: "In a detail",
			blocks: [
				{ type: 'text', text: "Solo en su grupo, arriba de lo demás. La insignia cambia con él." },
				{ type: 'demo', id: "in-a-detail", piece: "Switch" },
			]
		},
		{
			id: "disabled-with-its-reason",
			level: 3,
			title: "Disabled with its reason",
			blocks: [
				{ type: 'text', text: "Desactivado, su segunda línea dice qué falta. Agrega una cuenta y ya se puede encender." },
				{ type: 'demo', id: "disabled-with-its-reason", piece: "Switch" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. Mientras se presiona, su círculo se estira un poco." },
				{ type: 'state-table', id: "try-switch", piece: "Switch" },
			]
		},
		{
			id: "error",
			level: 2,
			title: "Error",
			blocks: [
				{ type: 'text', text: "Si el cambio no se pudo guardar, el error (<code>error</code>) sale de inmediato en su misma línea, debajo de la descripción, y se va cuando el producto lo quita." },
				{ type: 'text', text: "La primera vez falla; la segunda se guarda." },
				{ type: 'demo', id: "error", piece: "Switch" },
				{ type: 'rules', items: [
					"<b>Muestra lo que quedó guardado.</b> Cuando falla, el producto regresa el interruptor a como estaba.",
					"<b>El error ayuda a seguir.</b> El error dice qué pasó y qué hacer: «No se guardó. Prueba otra vez».",
					"<b>El error, en su línea.</b> Nada va debajo del grupo: con varios interruptores no se sabría de cuál es."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Prender o apagar algo que aplica ya", "Switch"], ["Aceptar una sola cosa y enviarla con un formulario", "Checkbox"], ["Elegir varias opciones de una lista", "Choice con multiple"]] },
	rules: [
		"<b>Aplica al tocarlo.</b> Un interruptor nunca espera a un botón Guardar; si el cambio necesita guardarse, es Checkbox.",
		"<b>El nombre dice qué se enciende.</b> «Recibir avisos», nunca «Activar o desactivar avisos».",
		"<b>Un solo nombre.</b> El nombre no cambia al encenderlo."
	]
};
