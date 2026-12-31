import type { Attempt } from '../../attempt';

const HOME = 'M240-200h120v-240h240v240h120v-360L480-740 240-560v360Zm-80 80v-480l320-240 320 240v480H520v-240h-80v240H160Zm320-350Z';
const SHAPES = 'm260-520 220-360 220 360H260ZM700-80q-75 0-127.5-52.5T520-260q0-75 52.5-127.5T700-440q75 0 127.5 52.5T880-260q0 75-52.5 127.5T700-80Zm-580-20v-320h320v320H120Zm580-60q42 0 71-29t29-71q0-42-29-71t-71-29q-42 0-71 29t-29 71q0 42 29 71t71 29Zm-500-20h160v-160H200v160Zm202-420h156l-78-126-78 126Zm78 0ZM360-340Zm340 80Z';
const CALENDAR = 'M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Zm280 240q-17 0-28.5-11.5T440-440q0-17 11.5-28.5T480-480q17 0 28.5 11.5T520-440q0 17-11.5 28.5T480-400Zm-188.5-11.5Q280-423 280-440t11.5-28.5Q303-480 320-480t28.5 11.5Q360-457 360-440t-11.5 28.5Q337-400 320-400t-28.5-11.5ZM640-400q-17 0-28.5-11.5T600-440q0-17 11.5-28.5T640-480q17 0 28.5 11.5T680-440q0 17-11.5 28.5T640-400ZM480-240q-17 0-28.5-11.5T440-280q0-17 11.5-28.5T480-320q17 0 28.5 11.5T520-280q0 17-11.5 28.5T480-240Zm-188.5-11.5Q280-263 280-280t11.5-28.5Q303-320 320-320t28.5 11.5Q360-297 360-280t-11.5 28.5Q337-240 320-240t-28.5-11.5ZM640-240q-17 0-28.5-11.5T600-280q0-17 11.5-28.5T640-320q17 0 28.5 11.5T680-280q0 17-11.5 28.5T640-240Z';
const PERSON = 'M234-276q51-39 114-61.5T480-360q69 0 132 22.5T726-276q35-41 54.5-93T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 59 19.5 111t54.5 93Zm146.5-204.5Q340-521 340-580t40.5-99.5Q421-720 480-720t99.5 40.5Q620-639 620-580t-40.5 99.5Q539-440 480-440t-99.5-40.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm100-95.5q47-15.5 86-44.5-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160q53 0 100-15.5ZM523-537q17-17 17-43t-17-43q-17-17-43-17t-43 17q-17 17-17 43t17 43q17 17 43 17t43-17Zm-43-43Zm0 360Z';

const places = (count: boolean) => [
	{ href: '#inicio', label: 'Inicio', icon: HOME },
	{ href: '#solicitudes', label: 'Solicitudes', icon: SHAPES, current: true, ...(count ? { count: 3, countLabel: '3 sin atender' } : {}) },
	{ href: '#agenda', label: 'Agenda', icon: CALENDAR }
];
const general = (count: boolean) => ({ name: 'General', items: places(count) });
const catalog = { name: 'Catálogo', items: [{ href: '#elementos', label: 'Elementos', icon: SHAPES }] };
const account = (label: string) => ({ href: '#cuenta', label, icon: PERSON });

export const attempt: Attempt = {
	names: { HOME, SHAPES, CALENDAR, PERSON },
	screen: 560,
	wide: true,
	picks: [
		{ name: 'Menú', prop: 'collapsed', options: [['Abierto', { collapsed: false }], ['Recogido', { collapsed: true }]] },
		{ name: 'Identidad', prop: 'name, plan', options: [['Corta', { name: 'Nombre', plan: 'Plan' }], ['Larga', { name: 'Talleres del Centro y la Ribera', plan: 'Plan de tres sucursales' }]] },
		{ name: 'Grupos', prop: 'groups', options: [['Dos', { groups: [general(true), catalog] }], ['Uno', { groups: [general(true)] }], ['Sin conteo', { groups: [general(false), catalog] }]] },
		{ name: 'Cuenta', prop: 'account', options: [['Tu cuenta', { account: account('Tu cuenta') }], ['Con nombre', { account: account('Ana López') }]] }
	],
	toggles: [],
	make: (props) => ({ label: 'Principal', collapseLabel: 'Recoger menú', expandLabel: 'Abrir menú', storageKey: 'manual-try-side-nav', ...props }),
	states: {
		control: 'a:not([aria-current])',
		forms: [false, true].map((collapsed) => ({
			name: collapsed ? 'Recogido' : 'Abierto',
			props: { collapsed, label: 'Principal', name: 'Nombre', plan: 'Plan', groups: [{ name: 'General', items: places(true).slice(0, 2) }], account: account('Tu cuenta'), collapseLabel: 'Recoger menú', expandLabel: 'Abrir menú', storageKey: 'manual-try-side-nav' }
		})),
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }]
	}
};
