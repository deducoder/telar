import type { Docs } from './types';

/** The page of Popover: a box that comes out of a button, with what the product wants inside. The canvas does not draw it. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Popover"],
			blocks: [
				{ type: 'text', text: "Toca el botón para abrirla y cerrarla. También se cierra al tocar fuera, al desplazar la página y con Escape. Su flecha siempre señala el botón, y si no cabe de un lado, sale del otro." },
				{ type: 'try', id: "try-popover", piece: "Popover" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." }]
		},
		{
			id: "information",
			level: 3,
			title: "Information",
			blocks: [
				{ type: 'text', text: "Lo que no cabe en una línea de <code>Tooltip</code>, y que también se lee en un teléfono." },
				{ type: 'demo', id: "information", piece: "Popover", drawn: 200 },
			]
		},
		{
			id: "settings-of-a-row",
			level: 3,
			title: "Settings of a row",
			blocks: [
				{ type: 'text', text: "Toda la fila es su botón. Los ajustes se aplican al tocarlos y la caja sigue abierta." },
				{ type: 'demo', id: "settings-of-a-row", piece: "Popover", drawn: 232 },
			]
		},
		{
			id: "breakdown-of-a-value",
			level: 3,
			title: "Breakdown of a value",
			blocks: [
				{ type: 'text', text: "De dónde sale un dato, junto a ese dato." },
				{ type: 'demo', id: "breakdown", piece: "Popover", drawn: 256 },
			]
		},
		{
			id: "a-field-that-is-saved",
			level: 3,
			title: "A field that is saved",
			blocks: [
				{ type: 'text', text: "Un cambio corto que se confirma en el pie. Con dos campos o más, usa <code>Dialog</code>." },
				{ type: 'demo', id: "a-field", piece: "Popover", drawn: 300 },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Cerrada y abierta, solo con su contenido y con cabecera y pie. Mientras está abierta, su botón se queda presionado." },
				{ type: 'state-table', id: "try-popover", piece: "Popover" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Ver o cambiar algo corto sin dejar la página", "Popover"], ["Decir el nombre de un botón de ícono, o algo más de un control", "Tooltip"], ["Elegir una acción de una lista; se toca una y se cierra", "Menu"], ["Contestar algo antes de seguir, o llenar varios campos", "Dialog"], ["Una tarea en el teléfono", "Sheet"]] },
	rules: [
		"<b>Lleva flecha lo que explica.</b> La flecha dice «esto habla de aquello». Lo que ofrece opciones, como <code>Menu</code>, no la lleva.",
		"<b>Se abre al tocar su botón.</b> Nunca al pasar el puntero: en un teléfono no existe.",
		"<b>Una a la vez.</b> Al abrir otra, la primera se cierra. Un segundo paso va en <code>Dialog</code> o en <code>Sheet</code>.",
		"<b>Nada importante solo ahí.</b> Se cierra con cualquier toque: un aviso o un error va en la página.",
		"<b>Se cierra al desplazar.</b> Quien mueve la página ya va a otra cosa. Con <code>keepOnScroll</code> sigue junto a su botón y se cierra cuando el botón deja de verse.",
		"<b>No bloquea.</b> No lleva velo: lo que está detrás se puede seguir usando.",
		"<b>Con poco adentro.</b> Mide entre 220 y 320 de ancho. Si hay que desplazarse mucho para leerla, va en su propia página o en una hoja."
	]
};
