import type { Attempt, Chosen } from '../../attempt';

const MAIL = 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z';
const SMS = 'M320-520q17 0 28.5-11.5T360-560q0-17-11.5-28.5T320-600q-17 0-28.5 11.5T280-560q0 17 11.5 28.5T320-520Zm160 0q17 0 28.5-11.5T520-560q0-17-11.5-28.5T480-600q-17 0-28.5 11.5T440-560q0 17 11.5 28.5T480-520Zm160 0q17 0 28.5-11.5T680-560q0-17-11.5-28.5T640-600q-17 0-28.5 11.5T600-560q0 17 11.5 28.5T640-520ZM80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z';
const CALL = 'M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12ZM241-600l66-66-17-94h-89q5 41 14 81t26 79Zm358 358q39 17 79.5 27t81.5 13v-88l-94-19-67 67ZM241-600Zm358 358Z';
const WEB = 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm0-80h420v-140H160v140Zm500 0h140v-360H660v360ZM160-460h420v-140H160v140Z';
const BELL = 'M160-200v-80h80v-280q0-83 50-147.5T420-792v-28q0-25 17.5-42.5T480-880q25 0 42.5 17.5T540-820v28q80 20 130 84.5T720-560v280h80v80H160Zm320-300Zm0 420q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM320-280h320v-280q0-66-47-113t-113-47q-66 0-113 47t-47 113v280Z';
const PHONE = 'En tu teléfono';
const DESK = 'En tu computadora';

const ways = [
	{ value: 'notice', label: 'Notificación', detail: 'Sale en la pantalla.', icon: BELL, group: PHONE },
	{ value: 'text', label: 'Mensaje de texto', detail: 'Llega aunque no tengas internet.', icon: SMS, group: PHONE },
	{ value: 'call', label: 'Llamada', detail: 'Primero agrega tu teléfono.', icon: CALL, group: PHONE, disabled: true },
	{ value: 'mail', label: 'Correo', detail: 'Uno por cada aviso.', icon: MAIL, group: DESK },
	{ value: 'page', label: 'En la página', detail: 'Solo lo ves al entrar.', icon: WEB, group: DESK }
];

/** The options with only what the controls ask for. The one that is turned off always says why. */
const optionsWith = ({ icon, detail, off, group }: Record<string, unknown>) =>
	ways.map((one) => ({
		value: one.value,
		label: one.label,
		...(detail || (off && one.disabled) ? { detail: one.detail } : {}),
		...(icon ? { icon: one.icon } : {}),
		...(group ? { group: one.group } : {}),
		...(off && one.disabled ? { disabled: true } : {})
	}));

const loose = ({ pick }: Chosen) => pick.Forma === 'Suelta';
const none = ({ on }: Chosen) => on['Sin opciones'] && 'No hay opciones';

export const attempt: Attempt = {
	names: { BELL, SMS, CALL, MAIL, WEB },
	shape: 'Forma',
	picks: [
		{ name: 'Forma', prop: 'compact', options: [['Campo', {}], ['Suelta', { compact: true }]] },
		{ name: 'La lista', prop: 'align', options: [['Automática', {}], ['Al inicio', { align: 'start' }], ['Al centro', { align: 'center' }], ['Al final', { align: 'end' }]], off: (chosen) => !loose(chosen) && 'Solo en la suelta' },
		{ name: 'Al abrir', prop: 'value', options: [['Sin elegir', {}], ['Con una elegida', { value: 'mail' }]], off: (chosen) => none(chosen) || (loose(chosen) && 'Siempre trae una') },
		{ name: 'Respuesta', prop: 'error, checking, success', options: [['Ninguna', {}], ['Error', { error: 'Elige cómo avisarte.' }], ['Revisando', { checking: 'Guardando…' }], ['Comprobado', { success: 'Te mandamos uno de prueba.' }]], only: (chosen) => (loose(chosen) ? ['Ninguna', 'Error'] : undefined) },
		{ name: 'Ícono', prop: 'icon, options.icon', options: [['Del campo', { icon: BELL }], ['En cada opción', { $icon: true }], ['Ninguno', {}]], only: (chosen) => (none(chosen) ? ['Del campo', 'Ninguno'] : undefined) }
	],
	toggles: [
		{ name: 'Chico en computadora', prop: 'small', props: { small: true } },
		{ name: 'Segunda línea', prop: 'options.detail', props: { $detail: true }, on: true, off: none },
		{ name: 'Una apagada', prop: 'options.disabled', props: { $off: true }, on: true, off: none },
		{ name: 'Grupos', prop: 'options.group', props: { $group: true }, on: true, off: none },
		{ name: 'Ayuda', prop: 'help', props: { help: 'Puedes cambiarlo después.' }, on: true, off: (chosen) => loose(chosen) && 'Solo en el campo' },
		{ name: 'Opcional', prop: 'optional', props: { optional: 'opcional' } },
		{ name: 'Texto sin elegir', prop: 'placeholder', props: { placeholder: 'Elige cómo te avisamos' }, off: (chosen) => none(chosen) || (loose(chosen) && 'Siempre trae una') || (chosen.pick['Al abrir'] === 'Con una elegida' && 'Ya hay una elegida') },
		{ name: 'Sin opciones', prop: 'emptyLabel', props: { $none: true, emptyLabel: 'Todavía no hay avisos' } },
		{ name: 'Enviado', prop: 'submitted', props: { submitted: true }, on: true, off: (chosen) => (loose(chosen) ? 'Solo en el campo' : chosen.pick.Respuesta !== 'Error' && 'Solo con un error') },
		{ name: 'Apagado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: 'select',
		forms: [
			{ name: 'Campo', props: { options: [{ value: 'mail', label: 'Correo' }], value: 'mail' } },
			{ name: 'Suelta', props: { options: [{ value: 'mail', label: 'Correo' }], value: 'mail', compact: true }, without: ['Revisando', 'Comprobado'] }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'Elige otra.', submitted: true } },
			{ name: 'Revisando', props: { checking: 'Revisando…' } },
			{ name: 'Comprobado', props: { success: 'Se puede usar.' } },
			{ name: 'Apagado', props: { disabled: true } }
		]
	},
	make: ({ $icon: icon, $detail: detail, $off: off, $group: group, $none: none, ...props }) => {
		const options = none ? [] : optionsWith({ icon, detail, off, group });
		if (!props.compact) return { ...props, options };
		// The loose one always comes with a value, when it has options: its error is that it was not saved
		const { error, ...rest } = props;
		return { ...rest, ...(error ? { error: 'No se guardó. Elige otra vez.' } : {}), ...(none ? {} : { value: 'mail' }), options };
	}
};
