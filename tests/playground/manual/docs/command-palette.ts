import type { Docs } from './types';

/** The page of CommandPalette. It has no board in the canvas, so this is its source. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["CommandPalette"],
			blocks: [
				{ type: 'text', text: "El producto le da todo: los resultados en <code>items</code>, lo que se puede hacer en <code>actions</code>, los accesos en <code>shortcuts</code> y sus textos." },
				{ type: 'try', id: "try-command-palette", piece: "CommandPalette" },
				{ type: 'rules', items: [
					"<b>Enlace o acción.</b> Cada elemento es <code>{ id, title, detail, icon, href, names, kind }</code>; con <code>href</code> es un enlace y sin él lo ejecuta <code>onselect</code>.",
					"<b>El producto la abre.</b> Se abre con <code>bind:open</code>.",
					"<b>Lo reciente no se pierde.</b> Los recientes se guardan bajo <code>storageKey</code>."
				] },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "La paleta en un producto: desde dónde se abre y qué pasa al elegir." }]
		},
		{
			id: "choose-something",
			level: 3,
			title: "Choose something",
			blocks: [
				{ type: 'text', text: "Escribe «factu» o «clien» y elige: el producto recibe lo elegido. Ábrela otra vez y estará en Recientes." },
				{ type: 'demo', id: "palette", piece: "CommandPalette", drawn: 404 },
			]
		},
		{
			id: "from-the-bar",
			level: 3,
			title: "From the bar",
			blocks: [
				{ type: 'text', text: "En un teléfono no hay atajo de teclas: la abre un botón de la barra de arriba. Ciérrala para verlo." },
				{ type: 'demo', id: "from-the-bar", piece: "CommandPalette", drawn: 404 },
			]
		},
		{
			id: "say-it-was-done",
			level: 3,
			title: "Say it was done",
			blocks: [
				{ type: 'text', text: "Elige una acción: lo que hace no se ve en la pantalla, así que el producto avisa que se hizo." },
				{ type: 'demo', id: "say-it-was-done", piece: "CommandPalette", drawn: 404 },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Lo que ofrece cambia con lo que la persona escribe." },
				{ type: 'states', id: "palette-states", piece: "CommandPalette", drawn: 520, states: [
					{ id: "nothing-written", name: "Sin escribir", text: "Primero lo que se eligió antes, después las acciones y los accesos." },
					{ id: "written", name: "Al escribir", text: "El mejor resultado va primero y los demás, en el grupo de su tipo. Se marca la parte que coincide." },
					{ id: "no-results", name: "Sin resultados", text: "Dice que no encontró nada, con lo que se escribió, y qué se puede hacer." },
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Llegar a cualquier parte de un producto, o hacer algo, desde donde se esté", "CommandPalette"], ["Elegir entre las opciones de un campo", "Select o Choice; entre decenas o cientos, Autocomplete"], ["Las pocas acciones de un elemento", "Menu"]] },
	rules: [
		"<b>Un solo atajo por pantalla.</b> Una paleta por pantalla responde a <code>⌘K</code> y <code>Ctrl+K</code>; las demás llevan <code>shortcut={false}</code>.",
		"<b>Lista aunque no se vea.</b> El componente se deja puesto aunque esté cerrado, para que el atajo lo abra. En un teléfono, además, hay un botón que la abre.",
		"<b>Sin abrumar.</b> Sin texto ofrece pocas cosas: hasta tres recientes, las acciones y unos cuantos accesos.",
		"<b>Que se sepa qué hace.</b> Una acción dice lo que hace con un verbo. Si el resultado no se ve en la pantalla, el producto avisa que se hizo.",
		"<b>El producto ordena los grupos.</b> <code>kind</code> es el nombre del grupo de un resultado, en plural, y el orden en que aparecen los tipos en <code>items</code> es el de sus grupos.",
		"<b>Los recientes no se mezclan.</b> <code>storageKey</code> es distinto para cada paleta: es donde se guardan sus recientes en el dispositivo."
	]
};
