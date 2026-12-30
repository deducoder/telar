import type { Docs } from './types';

/** The page of AppBar: the head of a screen, and HeadPill, for a product that puts its own buttons in it. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["AppBar"],
			blocks: [
				{ type: 'text', text: "Activa «Acompaña al desplazar» y mueve la lista. En un teléfono se ven hasta tres acciones y, desde cuatro, dos y ⋮; en una computadora regresar va escrito arriba, las dos primeras acciones llevan su texto y las demás van en ⋮ al final." },
				{ type: 'try', id: "try-app-bar", piece: "AppBar" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "La parte de arriba de varias pantallas, junto a otras piezas." }]
		},
		{
			id: "in-a-long-list",
			level: 3,
			title: "In a long list",
			blocks: [
				{ type: 'text', text: "Con <code>sticky</code> los botones se quedan arriba y el título va al centro; en un teléfono los tres se juntan en ⋮ para dejarle lugar. Es para listas en las que hace falta regresar o crear sin volver al inicio." },
				{ type: 'demo', id: "in-a-long-list", piece: "AppBar", flush: true },
			]
		},
		{
			id: "with-a-long-title",
			level: 3,
			title: "With a long title",
			blocks: [
				{ type: 'text', text: "Arriba el título baja de renglón y los dos botones están a la vista. Al desplazar se juntan en ⋮ para dejarle lugar; si aún no cabe, se corta con «…»." },
				{ type: 'demo', id: "with-a-long-title", piece: "AppBar", flush: true },
			]
		},
		{
			id: "with-a-search",
			level: 3,
			title: "With a search",
			blocks: [
				{ type: 'text', text: "Un lugar principal: no lleva regresar, así que el título va en la línea de su botón." },
				{ type: 'demo', id: "with-a-search", piece: "AppBar" },
			]
		},
		{
			id: "with-its-state",
			level: 3,
			title: "With its state",
			blocks: [
				{ type: 'text', text: "Un detalle, con <code>status</code>: en un teléfono va debajo del título, y en una computadora a su lado. Míralo en una computadora: al desplazar queda una línea con el lugar, el símbolo de su estado, el título y las acciones." },
				{ type: 'demo', id: "with-its-state", piece: "AppBar", flush: true },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Al desplazar un teléfono, los botones toman el fondo y la línea de la barra de pestañas. En una computadora no cambian: el fondo es de toda la línea." },
				{ type: 'state-table', id: "try-app-bar", piece: "AppBar" }
			]
		},
		{
			id: "your-own-buttons",
			level: 2,
			title: "Your own buttons",
			components: ["HeadPill"],
			blocks: [
				{ type: 'text', text: "Si la lista de <code>actions</code> no alcanza, pasa tus botones en un snippet. Dos o más botones de ícono van en <code>HeadPill</code>, una sola pastilla sin línea en medio. Aquí la ⋮ abre desde abajo una <code>Sheet</code> en el teléfono, a la mano del pulgar, y un <code>Menu</code> en una pantalla ancha." },
				{ type: 'demo', id: "your-own-buttons", piece: "PageHead", caption: "Toca ⋮." },
				{ type: 'rules', items: [
					"<b>De más valor, a la izquierda.</b> Regla de hemisferios: a la izquierda, lo de más valor de la página, lo que más se repite o lo que crea; a la derecha, la alternativa: ⋮ con las opciones de la página, buscar o los ajustes de la página.",
					"<b>Cada mitad responde sola.</b> Cada mitad es un botón de ícono sin fondo (<code>t-iconbtn t-iconbtn--plain</code>) y responde sola.",
					"<b>El producto decide los botones.</b> Tú decides qué botones lleva y qué abre cada uno; uno que lleva a otra página es un enlace y funciona sin JavaScript.",
					"<b>Juntos, en una pastilla.</b> Nunca dos botones de ícono sueltos junto al título: pesan como dos acciones. Si no hay alternativa, la acción va sola, sin pastilla.",
					"<b>Los ajustes, con lo suyo.</b> Dónde van los ajustes se decide al diseñar la página, no según cuántas cosas haya: si la cosa puede ser varias, como proyectos o sucursales, sus ajustes van en cada una desde la primera. La cabecera es para lo de la página. Así nada cambia de lugar cuando llega la segunda."
				] },
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["La parte de arriba de una pantalla", "AppBar"], ["La pantalla completa, con sus pestañas", "TabScreen"], ["La que cambia entre teléfono y computadora", "AppShell"], ["La cabecera de una hoja o un diálogo", "Sheet, Dialog"], ["Dónde está una página dentro de otras", "Breadcrumbs"]] },
	rules: [
		"<b>Regresar, solo si se abrió desde otra.</b> Un lugar principal de la barra de pestañas no lo lleva.",
		"<b>Una por pantalla.</b> Lleva el título que dice dónde estás.",
		"<b>Tres botones a la vista, como máximo.</b> Primero va la acción que más se usa. De cuatro en adelante, ⋮ ocupa el lugar del tercero.",
		"<b>Regresar dice a dónde.</b> Es un enlace a la pantalla anterior, no al historial del navegador.",
		"<b>El título manda.</b> Al desplazar va al centro, y los botones se juntan en ⋮ si le hace falta lugar."
	]
};
