import type { Docs } from './types';

/** The page of Pagination: the pages of a long list. The canvas does not draw it. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Pagination"],
			blocks: [
				{ type: 'text', text: "Qué números se ven depende de cuántas páginas hay y de cuánto mide su lugar. Avanza, regresa o toca un número." },
				{ type: 'try', id: "try-pagination", piece: "Pagination" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Debajo de lo que reparte en páginas, junto a otras piezas." }]
		},
		{
			id: "under-a-list",
			level: 3,
			title: "Under a list",
			blocks: [
				{ type: 'text', text: "Debajo de la lista, que cambia con cada página. En una pantalla angosta los números no caben y quedan las flechas y la cuenta." },
				{ type: 'demo', id: "under-a-list", piece: "Pagination", flush: true },
			]
		},
		{
			id: "in-a-narrow-place",
			level: 3,
			title: "In a narrow place",
			blocks: [
				{ type: 'text', text: "Donde los números no caben, como en un teléfono o en un panel, quedan las dos flechas y en qué página vas." },
				{ type: 'demo', id: "in-a-narrow-place", piece: "Pagination" },
			]
		},
		{
			id: "after-a-search",
			level: 3,
			title: "After a search",
			blocks: [
				{ type: 'text', text: "Con una búsqueda arriba: cada búsqueda empieza en su primera página, y si todo cabe en una, no se dibuja." },
				{ type: 'demo', id: "after-a-search", piece: "Pagination" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Sus enlaces en reposo, señalados, presionados y con foco. En la primera página, el de la anterior se apaga." },
				{ type: 'state-table', id: "try-pagination", piece: "Pagination" }
			]
		},
		{
			id: "pages-in-sight",
			level: 2,
			title: "Pages in sight",
			blocks: [
				{ type: 'table', head: ["Páginas", "Las que se ven"], rows: [["Hasta 7", "Todas"], ["Más de 7", "La primera, la última, la que está abierta y las de sus lados; los puntos dicen que ahí hay más"]] },
				{ type: 'rules', items: [
					"<b>Las flechas no se mueven.</b> Las flechas no cambian de lugar, así que puedes avanzar varias veces sin mover el cursor.",
					"<b>El producto da las direcciones.</b> Tú dices cuál está abierta (<code>page</code>), cuántas hay (<code>pages</code>) y la dirección de cada una (<code>href</code>)."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Recorrer una lista larga por páginas", "Pagination"], ["Cambiar entre pocas vistas hermanas, cada una con su nombre", "Link selector"], ["Decir en qué tarjeta va una fila que se desliza", "Page dots"], ["Decir en qué paso va un proceso", "Steps"]] },
	rules: [
		"<b>Enlaces, no botones.</b> Cada página es un enlace con su propia dirección. Así se puede compartir, guardar y abrir en otra pestaña.",
		"<b>Con una sola, nada.</b> Si hay una sola página, no se dibuja nada: no tienes que quitarla tú.",
		"<b>En los extremos se apaga.</b> En la primera página no se puede ir a la anterior, ni en la última a la siguiente. El enlace se queda en su lugar, a la mitad de su color.",
		"<b>Decide su lugar, no la pantalla.</b> Cambia sola cuando su lugar mide menos de 600.",
		"<b>De una en una.</b> Donde no caben los números solo se avanza o se regresa de una en una. Si la persona busca algo en particular, dale una búsqueda o un filtro.",
		"<b>Los textos son tuyos.</b> Todos los textos los pones tú, en el idioma de tu producto: los de las flechas, el de la cuenta y los que oye un lector de pantalla.",
		"<b>Se oye dónde estás.</b> Un lector de pantalla oye de qué son las páginas (<code>label</code>), cada número con su nombre (<code>pageLabel</code>) y cuál está abierta.",
		"<b>Si no existe, la más cercana.</b> Si alguien abre la dirección de una página que no existe, se marca la primera o la última. Decirle que esa página ya no está le toca a tu producto."
	]
};
