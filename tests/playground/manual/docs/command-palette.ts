import type { Docs } from './types';

/** The page of CommandPalette. It has no board in the canvas, so this is its source. */
export const docs: Docs = {
	sections: [
		{
			id: "how-to-use",
			level: 2,
			title: "How to use it",
			components: ["CommandPalette"],
			blocks: [
				{ type: 'text', text: "El producto le da todo: los resultados en <code>items</code>, lo que se puede hacer en <code>actions</code>, los accesos en <code>shortcuts</code> y sus textos." },
				{ type: 'rules', items: [
					"<b>Enlace o acción.</b> Cada elemento es <code>{ id, title, detail, icon, href, names, kind }</code>; con <code>href</code> es un enlace y sin él lo ejecuta <code>onselect</code>.",
					"<b>El producto la abre.</b> Se abre con <code>bind:open</code>.",
					"<b>Lo reciente no se pierde.</b> Los recientes se guardan bajo <code>storageKey</code>."
				] },
				{ type: 'demo', id: "palette", piece: "CommandPalette", caption: "Abre la paleta, escribe «factu» o «tema» y elige." },
			]
		},
	],
	which: { head: ["Necesidad", "Uso"], rows: [["Llegar a cualquier parte de un producto, o hacer algo, desde donde se esté", "CommandPalette"], ["Elegir entre las opciones de un campo", "Una hoja o Choice; entre decenas o cientos, Autocomplete"], ["Las pocas acciones de un elemento", "Menu"]] },
	rules: [
		"<b>Un solo atajo por pantalla.</b> Una paleta por pantalla responde a <code>⌘K</code> y <code>Ctrl+K</code>; las demás llevan <code>shortcut={false}</code>.",
		"<b>Lista aunque no se vea.</b> El componente se deja puesto aunque esté cerrado, para que el atajo lo abra. En un teléfono, además, hay un botón que la abre.",
		"<b>Sin abrumar.</b> Sin texto ofrece pocas cosas: hasta tres recientes, las acciones y unos cuantos accesos.",
		"<b>Que se sepa qué hace.</b> Una acción dice lo que hace con un verbo. Si el resultado no se ve en la pantalla, el producto avisa que se hizo.",
		"<b>El producto ordena los grupos.</b> <code>kind</code> es el nombre del grupo de un resultado, en plural, y el orden en que aparecen los tipos en <code>items</code> es el de sus grupos.",
		"<b>Los recientes no se mezclan.</b> <code>storageKey</code> es distinto para cada paleta: es donde se guardan sus recientes en el dispositivo."
	]
};
