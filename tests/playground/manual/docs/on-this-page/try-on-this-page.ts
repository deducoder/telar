import { written, type Attempt, type Chosen, type Props } from '../../attempt';

const all = [
	{ id: 'ensayo-introduccion', title: 'Introducción' },
	{ id: 'ensayo-instalacion', title: 'Instalación' },
	{ id: 'ensayo-uso', title: 'Uso' },
	{ id: 'ensayo-reglas', title: 'Reglas' },
	{ id: 'ensayo-preguntas', title: 'Preguntas frecuentes antes de publicar' }
];
const inside = all.map((one, at) => (at === 1 ? { ...one, sub: true } : one));
const route = [{ label: 'Ayuda', href: '#ayuda' }, { label: 'Guías', href: '#guias' }, { label: 'Guía de inicio', href: '#guia' }];
const long = written('(n, total) => `${n} de ${total}`', (n: number, total: number) => `${n} de ${total}`);
const short = written('(n, total) => `${n}/${total}`', (n: number, total: number) => `${n}/${total}`);
const make = ({ $short, ...props }: Props) => ({ ...props, ...(props.progress ? { position: $short ? short : long } : {}), label: 'En esta página', closeLabel: 'Cerrar', address: false });
const bar = ({ pick }: Chosen) => pick.Forma !== 'Barra' && 'Solo en la barra';

export const attempt: Attempt = {
	parts: ['form'],
	shape: 'Forma',
	wide: true,
	tall: 320,
	picks: [
		{ name: 'Forma', prop: 'compact, progress, pills', options: [['Barra', { form: 'bar', progress: true }], ['Riel', { form: 'rail' }], ['Fila', { form: 'row', compact: true }], ['Pastillas', { form: 'pills', pills: true }]] },
		{ name: 'Secciones', prop: 'sections', options: [['Cinco', { sections: all }], ['Con una dentro', { sections: inside }], ['Dos', { sections: all.slice(0, 2) }]] },
		{ name: 'Posición', prop: 'position', options: [['Con palabra', {}], ['Con diagonal', { $short: true }]], off: bar }
	],
	toggles: [{ name: 'Con la ruta', prop: 'breadcrumbs, title', props: { breadcrumbs: route, breadcrumbsLabel: 'Dónde estás', title: 'ensayo-titulo' }, off: bar }],
	make,
	states: {
		control: 'a',
		forms: [
			{ name: 'Riel', props: make({ form: 'alone', sections: all.slice(0, 3) }) }
		],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }]
	}
};
