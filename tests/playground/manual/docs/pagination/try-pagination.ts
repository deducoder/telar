import { written, type Attempt, type Props } from '../../attempt';

const given = {
	href: written('(page) => `?pagina=${page}`', (page: number) => `?pagina=${page}`),
	label: 'Páginas de registros',
	pageLabel: written('(page) => `Página ${page}`', (page: number) => `Página ${page}`)
};
const make = ({ $at, ...props }: Props) => ({ ...given, ...props, page: $at === 'first' ? 1 : $at === 'last' ? props.pages : 4 });
const words = { previousLabel: 'Anterior', nextLabel: 'Siguiente' };
const counted = written('(page, pages) => `Página ${page} de ${pages}`', (page: number, pages: number) => `Página ${page} de ${pages}`);
const short = written('(page, pages) => `${page} de ${pages}`', (page: number, pages: number) => `${page} de ${pages}`);
const form = make({ pages: 12, ...words, countLabel: counted });

export const attempt: Attempt = {
	// The whole width of its box, where the numbers fit on a computer
	screen: 116,
	wide: true,
	picks: [
		{ name: 'Cuántas', prop: 'pages', options: [['Doce', { pages: 12 }], ['Cinco', { pages: 5 }], ['Treinta', { pages: 30 }]] },
		{ name: 'Abierta', prop: 'page', options: [['La cuarta', {}], ['La primera', { $at: 'first' }], ['La última', { $at: 'last' }]] },
		{ name: 'Las flechas', prop: 'previousLabel, nextLabel', options: [['Cortas', words], ['Largas', { previousLabel: 'Página anterior', nextLabel: 'Página siguiente' }]] },
		{ name: 'La cuenta', prop: 'countLabel', options: [['Con la palabra', { countLabel: counted }], ['Solo números', { countLabel: short }]] }
	],
	toggles: [],
	make,
	states: {
		control: 'a',
		forms: [{ name: 'Con doce páginas', props: form }],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }, { name: 'Apagado', props: { page: 1 } }]
	}
};
