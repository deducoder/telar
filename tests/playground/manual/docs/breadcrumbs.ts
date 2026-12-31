import type { Docs } from './types';

/** The page of Breadcrumbs: where a page is in the product, on a wide screen. The canvas does not draw it, so this is its source. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Breadcrumbs"],
			blocks: [
				{ type: 'text', text: "Arriba del título de una página, en una pantalla ancha. El producto da todos los niveles (<code>items</code>), cada uno con su nombre (<code>label</code>) y su enlace (<code>href</code>); el último es la página actual. Telar muestra los últimos cuatro. En un teléfono la ruta no sale: la cabecera ya trae su flecha para regresar." },
				{ type: 'try', id: "try-breadcrumbs", piece: "Breadcrumbs" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "La ruta arriba de una página, junto a otras piezas. Solo se ve en una pantalla ancha." }]
		},
		{
			id: "route",
			level: 3,
			title: "Going down and up",
			blocks: [
				{ type: 'text', text: "Entra a un nivel con el botón y sube con la ruta: al subir, el nivel que había salido regresa." },
				{ type: 'demo', id: "route", piece: "Breadcrumbs" },
			]
		},
		{
			id: "long-name",
			level: 3,
			title: "Long name",
			blocks: [
				{ type: 'text', text: "La ruta va siempre en una línea. Si no cabe, solo se corta el nombre de la página actual, que se lee completo en su título." },
				{ type: 'demo', id: "long-name", piece: "Breadcrumbs" },
			]
		},
		{
			id: "over-tabs",
			level: 3,
			title: "Over tabs",
			blocks: [
				{ type: 'text', text: "La ruta dice dónde está la página y las pestañas cambian lo que hay dentro de ella." },
				{ type: 'demo', id: "over-tabs", piece: "Breadcrumbs" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Un nivel de arriba en reposo, señalado, presionado y con foco. En una pantalla angosta la ruta no sale y aquí se ve solo el título." },
				{ type: 'state-table', id: "try-breadcrumbs", piece: "Breadcrumbs" }
			]
		},
		{
			id: "on-this-page",
			level: 2,
			title: "On this page",
			blocks: [
				{ type: 'text', text: "La barra con avance de «En esta página» también dice la ruta cuando el título de la página ya no se ve, como en este manual." },
				{ type: 'rules', items: [
					"<b>Los mismos niveles.</b> Recibe los mismos niveles en <code>breadcrumbs</code> y el nombre de la ruta en <code>breadcrumbsLabel</code>.",
					"<b>Enlaces solo en pantalla ancha.</b> Desde 1024 son enlaces; en un teléfono, texto."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir en qué parte del producto está una página y subir de nivel, en una pantalla ancha", "Breadcrumbs"], ["Regresar al nivel de arriba en un teléfono", "La flecha de la cabecera"], ["Cambiar entre páginas hermanas", "Link selector"], ["Ir a los lugares principales del producto", "La navegación lateral o la tab bar"], ["Ir a una sección de la misma página", "On this page"]] },
	rules: [
		"<b>El inicio es opcional.</b> El inicio puede salir de la ruta, porque la navegación del producto ya lleva a él.",
		"<b>La actual no se toca.</b> La página actual no es enlace: ya estás ahí.",
		"<b>La flecha es de las filas.</b> Los niveles se separan con «/». La flecha «›» dice en Telar que una fila abre algo.",
		"<b>Nombres cortos arriba.</b> Los nombres de los niveles de arriba no se cortan: que sean cortos. Si juntos ocupan más que la página, el final de la ruta no se ve.",
		"<b>Una página, siempre su ruta.</b> La ruta dice cómo está hecho el producto, nunca el camino que siguió la persona: es la misma si llegó por un enlace directo o por la búsqueda.",
		"<b>Completa, sin recortes.</b> Da siempre todos los niveles. Telar elige cuáles se ven: no los recortes tú.",
		"<b>Una ruta por página.</b> Arriba de su título, desde 1024 de ancho.",
		"<b>También se oye.</b> <code>label</code> es el nombre de la ruta para un lector de pantalla, como «Dónde estás». Las «/» no se oyen.",
		"<b>Cambia en dos tiempos.</b> Si el producto cambia de página sin recargar, los niveles cambian en dos tiempos: primero se va lo que sale y después la ruta se acomoda. Con movimiento reducido no se desliza."
	]
};
