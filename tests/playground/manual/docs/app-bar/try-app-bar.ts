import { written, type Attempt } from '../../attempt';

const ICONS = {
	ADD: 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z',
	SEARCH: 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z',
	SHARE: 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z',
	FILE: 'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520Z',
	TRASH: 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z'
};
const act = (label: string, icon: string) => ({ label, icon, onclick: written(`() => console.log('${label}')`, () => {}) });
const ACTIONS = [act('Crear pedido', ICONS.ADD), act('Buscar', ICONS.SEARCH), act('Compartir', ICONS.SHARE), act('Exportar', ICONS.FILE), act('Vaciar', ICONS.TRASH)];
const BACK = { href: '#inicio', label: 'Regresar a Inicio', name: 'Inicio' };

export const attempt: Attempt = {
	names: ICONS,
	parts: ['list', 'mark'],
	// Across the whole box, so on a computer it has the width of a screen
	wide: true,
	screen: 360,
	picks: [
		{ name: 'Título', prop: 'title', options: [['Corto', { title: 'Pedidos' }], ['Largo', { title: 'Pedidos por entregar en el centro' }]] },
		{
			name: 'Acciones',
			prop: 'actions',
			options: [
				['Tres', { actions: ACTIONS.slice(0, 3) }],
				['Cuatro', { actions: ACTIONS.slice(0, 4) }],
				['Cinco', { actions: ACTIONS }],
				['Dos', { actions: ACTIONS.slice(0, 2) }],
				['Una', { actions: ACTIONS.slice(0, 1) }],
				['Ninguna', {}]
			]
		}
	],
	toggles: [
		{ name: 'Para regresar', prop: 'back', props: { back: BACK } },
		{ name: 'Con una frase', prop: 'subtitle', props: { subtitle: 'Los de hoy, del más nuevo al más viejo.' } },
		{ name: 'Con su estado', prop: 'status', props: { mark: true } },
		{ name: 'Acompaña al desplazar', prop: 'sticky', props: { sticky: true } }
	],
	states: {
		// The head for the look it takes as the page scrolls, and only its main button for what a pointer or the keyboard does: they are never on two at once
		control: '.t-appbar,.t-appbar-acts>.t-btn--primary,.t-appbar-acts>.t-headpill>:first-child .t-iconbtn',
		forms: [{ name: 'Con regreso y dos acciones', props: { list: false, title: 'Pedidos', back: BACK, actions: ACTIONS.slice(0, 2) } }],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Al desplazar', held: 'is-over' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' }
		]
	}
};
