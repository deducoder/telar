import type { Docs } from './types';

/** The page of Switch: something that turns on or off when it is touched. The canvas draws it inside its board of selection; here the component has its own page. */
export const docs: Docs = {
	import: "import Switch from 'telar/components/Switch.svelte';",
	sections: [
		{
			id: "switch",
			level: 2,
			title: "Switch",
			blocks: [
				{ type: 'text', text: "Va en una línea dentro de un grupo (<code>t-group</code>), solo o con otros. Toda la línea se toca y el cambio aplica en el momento. Su ayuda es la segunda línea (<code>detail</code>): dice qué hace o por qué no se puede tocar." },
				{ type: 'demo', id: "switch", piece: "Switch" },
			]
		},
		{
			id: "error",
			level: 2,
			title: "Error",
			blocks: [
				{ type: 'text', text: "Si el cambio no se pudo guardar, el error (<code>error</code>) sale de inmediato en su misma línea, debajo de la descripción, y se va cuando el producto lo quita." },
				{ type: 'demo', id: "error", piece: "Switch", caption: "La primera vez falla; la segunda se guarda." },
				{ type: 'rules', items: ["Cuando falla, el producto regresa el interruptor a como estaba.", "El error dice qué pasó y qué hacer: «No se guardó. Prueba otra vez».", "Nada va debajo del grupo: con varios interruptores no se sabría de cuál es."] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Prender o apagar algo que aplica ya", "Switch"], ["Aceptar una sola cosa y enviarla con un formulario", "Checkbox"], ["Elegir varias opciones de una lista", "Choice con multiple"]] },
	rules: ["Un interruptor nunca espera a un botón Guardar; si el cambio necesita guardarse, es Checkbox.", "El nombre dice qué se enciende: «Recibir avisos», nunca «Activar o desactivar avisos».", "El nombre no cambia al encenderlo."]
};
