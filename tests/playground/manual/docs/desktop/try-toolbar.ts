import type { Attempt } from '../../attempt';

const LIST = 'M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z';
const GRID = 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160Zm-80 480v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Zm-80 480v-320h320v320H520Zm80-80h160v-160H600v160Z';
const views = [{ value: 'lista', label: 'Lista', icon: LIST }, { value: 'cuadricula', label: 'Cuadrícula', icon: GRID }];

export const attempt: Attempt = {
	names: { LIST, GRID },
	parts: ['filters'],
	tall: 120,
	wide: true,
	picks: [
		{ name: 'Buscador', prop: 'searchLabel', options: [['Buscar', { searchLabel: 'Buscar' }], ['Buscar elementos', { searchLabel: 'Buscar elementos' }]] },
		{ name: 'Escrito', prop: 'search', options: [['Nada', {}], ['Una palabra', { search: 'vasija' }]] },
		{ name: 'Vistas', prop: 'views', options: [['Dos', { views, viewsLabel: 'Vista' }], ['Sin control', {}]] },
		{ name: 'Vista elegida', prop: 'view', options: [['La lista', { view: 'lista' }], ['La cuadrícula', { view: 'cuadricula' }]], off: ({ pick }) => pick['Vistas'] === 'Sin control' && 'Sin vistas no hay cuál' }
	],
	toggles: [{ name: 'Con píldoras', prop: 'pills', props: { filters: true } }]
};
