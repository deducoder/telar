import type { Attempt } from '../../attempt';

const LIST = 'M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z';
const GRID = 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160Zm-80 480v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Zm-80 480v-320h320v320H520Zm80-80h160v-160H600v160Z';
const views = [{ value: 'lista', label: 'Lista', icon: LIST }, { value: 'cuadricula', label: 'Cuadrícula', icon: GRID }];
const filters = [
	{ key: 'section', label: 'Sección', all: 'Todas las secciones', options: [{ value: 'uno', label: 'Sección uno' }, { value: 'dos', label: 'Sección dos' }] },
	{ key: 'state', label: 'Estado', all: 'Todos los estados', options: [{ value: 'disponible', label: 'Disponible' }, { value: 'pausa', label: 'En pausa' }] },
	{ key: 'price', label: 'Precio', all: 'Todos los precios', options: [{ value: 'bajo', label: 'Hasta $30' }, { value: 'alto', label: 'Más de $30' }] }
];

export const attempt: Attempt = {
	names: { LIST, GRID },
	parts: ['pilled'],
	tall: 168,
	wide: true,
	whole: true,
	picks: [
		{ name: 'Buscador', prop: 'searchLabel', options: [['Buscar', { searchLabel: 'Buscar' }], ['Buscar elementos', { searchLabel: 'Buscar elementos' }]] },
		{ name: 'Escrito', prop: 'search', options: [['Nada', {}], ['Una palabra', { search: 'vasija' }]] },
		{ name: 'Cuántos filtros', prop: 'filters', options: [['Tres', { filters }], ['Uno', { filters: filters.slice(0, 1) }], ['Sin filtros', {}]] },
		{ name: 'Elegido', prop: 'chosen', options: [['Nada', {}], ['Una sección', { chosen: { section: 'uno' } }]], off: ({ pick }) => pick['Cuántos filtros'] === 'Sin filtros' && 'Sin filtros no hay qué elegir' },
		{ name: 'Vistas', prop: 'views', options: [['Dos', { views, viewsLabel: 'Vista' }], ['Sin control', {}]] },
		{ name: 'Vista elegida', prop: 'view', options: [['La lista', { view: 'lista' }], ['La cuadrícula', { view: 'cuadricula' }]], off: ({ pick }) => pick['Vistas'] === 'Sin control' && 'Sin vistas no hay cuál' }
	],
	toggles: [{ name: 'Con píldoras', prop: 'pills', props: { pilled: true } }]
};
