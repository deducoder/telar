import { written, type Attempt } from '../../attempt';

const ICONS = {
	EXPORT: 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z',
	ARCHIVE: 'm480-240 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160ZM200-640v440h560v-440H200Zm0 520q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T250-840h460q18 0 34.5 7.5T772-811l50 61q9 11 13.5 24t4.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Z',
	TRASH: 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z',
	COPY: 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z',
	PRINT: 'M640-640v-120H320v120h-80v-200h480v200h-80Zm-480 80h640-640Zm560 100q17 0 28.5-11.500T760-500q0-17-11.500-28.500T720-540q-17 0-28.500 11.500T680-500q0 17 11.500 28.500T720-460Zm-80 260v-160H320v160h320Zm80 80H240v-160H80v-240q0-51 35-85.500t85-34.500h560q51 0 85.500 34.500T880-520v240H720v160Zm80-240v-160q0-17-11.500-28.500T760-560H200q-17 0-28.500 11.500T160-520v160h80v-80h480v80h80Z'
};
const act = (label: string, icon: string) => ({ label, icon, onclick: written(`() => console.log('${label}')`, () => {}) });
const EXPORT = act('Exportar', ICONS.EXPORT);
const ARCHIVE = act('Archivar', ICONS.ARCHIVE);
const REMOVE = act('Eliminar', ICONS.TRASH);
const THREE = [EXPORT, ARCHIVE, REMOVE];
/** The same ones, the second one off. */
const off = (actions: object[]) => actions.map((one, at) => (at === 1 ? { ...one, disabled: true } : one));

export const attempt: Attempt = {
	names: ICONS,
	parts: ['list'],
	screen: 480,
	picks: [
		{
			name: 'Acciones',
			prop: 'actions, moreLabel',
			options: [
				['Tres', { actions: THREE }],
				['Dos', { actions: [EXPORT, REMOVE] }],
				['Cinco, con «Más»', { actions: [EXPORT, ARCHIVE, act('Duplicar', ICONS.COPY), act('Imprimir', ICONS.PRINT), REMOVE], moreLabel: 'Más' }]
			]
		}
	],
	toggles: [
		{ name: 'Una apagada', prop: 'actions.disabled', props: { $off: true } },
		{ name: 'Sin nada elegido', prop: 'open', props: { chosen: [] } }
	],
	make: ({ $off: oneOff, actions, ...props }) => ({ actions: oneOff ? off(actions) : actions, chosen: [2, 5], ...props }),
	states: {
		// The bar for its size, and its first action for what a pointer or the keyboard does
		control: '.t-chosenbar,.t-chosenbar-body>:first-child',
		forms: [{ name: 'Con tres acciones', props: { list: false, chosen: [1], actions: THREE } }],
		rows: [
			{ name: 'Al llegar' },
			{ name: 'Al bajar', held: 'is-small' },
			{ name: 'Encima', held: 'is-hover' },
			{ name: 'Presionada', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Una apagada', props: { actions: off(THREE) } }
		]
	}
};
