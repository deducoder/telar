import type { Docs } from './types';

/** The page of Meter: how much there is of a total. The canvas draws it inside its board of feedback; here it has its own page. */
export const docs: Docs = {
	import: "import Meter from 'telar/components/Meter.svelte';",
	sections: [
		{
			id: "meter",
			level: 2,
			title: "Meter",
			blocks: [
				{ type: 'text', text: "Dice qué se mide (<code>label</code>), cuánto hay (<code>value</code>) de cuánto (<code>max</code>) y cómo se lee (<code>valueLabel</code>). Sube y baja: no avanza hacia un final." },
				{ type: 'demo', id: "meter", piece: "Meter", caption: "Llénalo y mira que no cambia de color." },
				{ type: 'rules', items: ["El valor se lee completo, con su total: «32 de 50». La barra sola no dice cuánto.", "Cuando se llena, dilo también con palabras: «50 de 50 · lleno»."] },
			]
		},
		{
			id: "several-together",
			level: 2,
			title: "Several together",
			blocks: [
				{ type: 'text', text: "Varios medidores de una misma cosa, como los límites de un plan, van dentro de un <code>t-meters</code>, que les da su espacio." },
				{ type: 'demo', id: "several-together", piece: "Meter" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir cuánto hay de un total que no termina", "Meter"], ["Decir cuánto falta para que algo termine", "Progress"], ["Mostrar cifras que no tienen un total", "Figures"]] },
	rules: ["Lleno es un límite, no un éxito: la barra conserva su color y nunca va en verde. Lo que cambia es su número, que sale más fuerte.", "Si la persona necesita más espacio, dile qué puede hacer junto al medidor: quitar algo o cambiar de plan."]
};
