import type { Attempt } from '../../attempt';

const EDIT = 'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z';
const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
const SHARE = 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z';
const REMOVE = 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';

export const attempt: Attempt = {
	names: { EDIT, COPY, SHARE, REMOVE },
	// The menu takes its place as it opens: another button opens it again in the place of that one
	shape: 'Botón',
	parts: ['look'],
	drawn: 352,
	picks: [
		{ name: 'Botón', prop: 'trigger, triggerClass, center', options: [['Con texto', { triggerClass: 't-btn t-btn--secondary' }], ['Solo ícono', { look: 'icon', triggerClass: 't-iconbtn t-iconbtn--plain' }], ['Solo, en medio', { look: 'alone', triggerClass: 't-btn t-btn--secondary', center: true }]] },
		{ name: 'Al mantenerlo', prop: 'triggerHold', options: [['Como en Telar', {}], ['El del navegador', { triggerHold: 'menu' }], ['Nada', { triggerHold: 'none' }]], off: ({ on }) => !on['El botón es enlace'] && 'Solo si es enlace' }
	],
	toggles: [
		{ name: 'Íconos', prop: 'items.icon', props: { $icons: true }, on: true },
		{ name: 'Eliminar aparte', prop: 'items.danger, items.separated', props: { $remove: true }, on: true },
		{ name: 'Una apagada', prop: 'items.off, items.reason', props: { $off: true } },
		{ name: 'Una es enlace', prop: 'items.href, items.target', props: { $link: true }, says: () => 'Se abre en otra pestaña' },
		{ name: 'El botón es enlace', prop: 'triggerHref', props: { triggerHref: '?opciones' }, says: () => 'También sirve sin JavaScript' }
	],
	make: ({ $icons: icons, $remove: remove, $off: off, $link: link, ...props }) => ({
		label: 'Opciones de Elemento uno',
		...props,
		items: [
			{ value: 'edit', label: 'Editar', ...(icons && { icon: EDIT }) },
			{ value: 'copy', label: 'Duplicar', ...(icons && { icon: COPY }), ...(off && { off: true, reason: 'Ya hay una copia' }) },
			{ value: 'share', label: 'Compartir', ...(icons && { icon: SHARE }), ...(link && { href: '/elementos/1', target: '_blank' }) },
			...(remove ? [{ value: 'remove', label: 'Eliminar', ...(icons && { icon: REMOVE }), danger: true, separated: true }] : [])
		]
	})
};
