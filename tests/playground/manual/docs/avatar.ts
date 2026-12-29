import type { Docs } from './types';

/** The page of Avatar and AvatarGroup: a person, or several, by their photo or their initials. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Avatar"],
			blocks: [
				{ type: 'text', text: "El producto pasa el nombre (<code>name</code>) y, si la tiene, la foto (<code>src</code>). Telar saca las iniciales y cambia a la foto cuando termina de cargar. Las fotos de esta página son dibujos." },
				{ type: 'try', id: "try-avatar", piece: "Avatar" },
			]
		},
		{
			id: "several-people",
			level: 3,
			title: "Several people",
			components: ["AvatarGroup"],
			blocks: [
				{ type: 'text', text: "Con <code>AvatarGroup</code> van varias en poco espacio. El producto elige cuántas se ven (<code>max</code>) y las que no caben se cuentan al final." },
				{ type: 'try', id: "try-avatar-group", piece: "AvatarGroup" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que se ve en cada caso y dónde se usa, junto a otras piezas." }]
		},
		{
			id: "content",
			level: 3,
			title: "Content",
			blocks: [
				{ type: 'text', text: "La caja nunca queda vacía ni rota: si la foto falla, se quedan las iniciales. Un nombre sin letras, como un teléfono, lleva el ícono de persona." },
				{ type: 'demo', id: "content", piece: "Avatar" },
			]
		},
		{
			id: "in-a-row",
			level: 3,
			title: "In a row",
			blocks: [
				{ type: 'text', text: "La foto ayuda a encontrar; el nombre es lo que se lee. Con el nombre escrito al lado, <code>decorative</code> evita que un lector de pantalla lo diga dos veces." },
				{ type: 'demo', id: "in-a-row", piece: "Avatar" },
			]
		},
		{
			id: "group",
			level: 3,
			title: "Group",
			blocks: [
				{ type: 'text', text: "Quiénes participan, al final de una fila. <code>label</code> dice cuántas o quiénes son: un lector de pantalla lo oye una sola vez." },
				{ type: 'demo', id: "group", piece: "AvatarGroup" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Lo que puede mostrar, en sus tres tamaños: junto a un texto, en una fila y en la cabeza de un perfil. El cuadrado es para lo que no es una persona, como un equipo." },
				{ type: 'state-table', id: "try-avatar", piece: "Avatar" }
			]
		}
	],
	which: { head: ["Need", "Use"], rows: [["Decir quién es una persona", "Avatar"], ["Decir quiénes participan, en poco espacio", "AvatarGroup"], ["Cambiar la foto de un perfil", "FileUpload"], ["La foto de un producto o de un lugar", "LazyImage"], ["La foto y el nombre de un negocio", "Identity"]] },
	rules: [
		"<b>Es de personas.</b> Un negocio sin foto no lleva su inicial: sale solo su nombre, como en <code>Identity</code>.",
		"<b>No se toca solo.</b> Para que abra algo, va dentro de una fila, un botón o un enlace.",
		"<b>Escribe el nombre cuando importe quién es.</b> Dos personas pueden tener las mismas iniciales.",
		"<b>El estado no va encima.</b> «En línea» o «En pausa» se dice con <code>Badge</code> junto al nombre: un punto de color solo no se entiende."
	]
};
