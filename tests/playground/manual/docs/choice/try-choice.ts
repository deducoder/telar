import type { Attempt, Chosen } from '../../attempt';

interface Content {
	label: string;
	help: string;
	error: string;
	chosen: string[];
	options: { value: string; label: string; detail?: string; disabled?: boolean }[];
}
const delivery: Content = {
	label: 'Entrega',
	help: 'Puedes cambiarla después.',
	error: 'Elige cómo lo recibes.',
	chosen: ['recoger'],
	options: [
		{ value: 'recoger', label: 'Recoger', detail: 'Hoy mismo, sin costo.' },
		{ value: 'domicilio', label: 'A domicilio', detail: 'De 2 a 3 días, $80.' },
		{ value: 'punto', label: 'Punto de entrega', detail: 'Todavía no llega a tu zona.', disabled: true }
	]
};
const notices: Content = {
	label: 'Avisos',
	help: 'Puedes cambiarlos después.',
	error: 'Elige al menos uno.',
	chosen: ['resumen'],
	options: [
		{ value: 'mensajes', label: 'Mensajes nuevos', detail: 'En cuanto llegan.' },
		{ value: 'resumen', label: 'Resumen semanal', detail: 'Cada lunes.' },
		{ value: 'novedades', label: 'Novedades', detail: 'Primero confirma tu correo.', disabled: true }
	]
};
const days: Content = {
	label: 'Días',
	help: 'Puedes cambiarlos después.',
	error: 'Elige al menos uno.',
	chosen: ['martes', 'jueves'],
	options: [
		...['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map((label) => ({ value: label.toLowerCase(), label, detail: label === 'Sábado' ? 'De 9 a 14.' : 'De 9 a 18.' })),
		{ value: 'domingo', label: 'Domingo', detail: 'Está cerrado.', disabled: true }
	]
};

const several = ({ pick }: Chosen) => pick['Se eligen'] !== 'Una';
const onlyMany = ({ pick }: Chosen) => pick['Se eligen'] !== 'Más de seis' && 'Solo con más de seis';

export const attempt: Attempt = {
	// Three options with their second line, the row that marks them all and the help
	tall: 318,
	picks: [
		{ name: 'Se eligen', prop: 'multiple, options', options: [['Una', {}], ['Varias', { multiple: true }], ['Más de seis', { multiple: true, $many: true }]] },
		{ name: 'Al abrir', prop: 'value', options: [['Sin elegir', {}], ['Con lo elegido', { $chosen: true }]], off: ({ on }) => on.Error && 'Con error, falta' }
	],
	toggles: [
		{ name: 'Segunda línea', prop: 'options.detail', props: { $detail: true }, on: true },
		{ name: 'Una deshabilitada', prop: 'options.disabled', props: { $off: true }, on: true },
		{ name: 'Fila que marca todas', prop: 'all', props: { all: 'Todos' }, off: (chosen) => !several(chosen) && 'Solo con varias' },
		{ name: 'Ayuda', prop: 'help', props: { $help: true }, on: true },
		{ name: 'Error', prop: 'error', props: { $error: true } },
		{ name: 'Enviado', prop: 'submitted', props: { submitted: true }, on: true, off: ({ on }) => !on.Error && 'Solo con un error' },
		{ name: 'En un formulario', prop: 'name', props: { $name: true } },
		{ name: 'Texto sin elegir', prop: 'placeholder', props: { placeholder: 'Elige los que quieras' }, off: (chosen) => onlyMany(chosen) || (chosen.pick['Al abrir'] !== 'Sin elegir' && !chosen.on.Error && 'Ya hay elegidos') },
		{ name: 'Otras palabras', prop: 'summary, count', props: { words: true }, off: onlyMany },
		{ name: 'Otros botones', prop: 'doneLabel, closeLabel', props: { doneLabel: 'Usar estos', closeLabel: 'Salir' }, off: onlyMany }
	],
	states: {
		// The second option, which is not the one chosen: its row takes the pointer, and its control the focus
		control: '.t-line:nth-child(2), .t-line:nth-child(2) > input',
		forms: [
			{ name: 'Una', props: { label: 'Una', options: [{ value: 'a', label: 'Mensual' }, { value: 'b', label: 'Anual' }], choice: 'a' } },
			{ name: 'Varias', props: { label: 'Varias', options: [{ value: 'a', label: 'Mensajes' }, { value: 'b', label: 'Resumen' }], multiple: true, choices: ['a'] } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalada', held: 'is-hover' },
			{ name: 'Presionada', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'Falta elegir.', submitted: true, choice: null, choices: [] } },
			{ name: 'Desactivada', props: { options: [{ value: 'a', label: 'Primera' }, { value: 'b', label: 'Segunda', disabled: true }] } }
		]
	},
	make: ({ $many: more, $chosen: chosen, $detail: detail, $off: off, $help: help, $error: error, $name: name, ...props }) => {
		const content = more ? days : props.multiple ? notices : delivery;
		return {
			label: content.label,
			options: content.options.map((one) => ({
				value: one.value,
				label: one.label,
				...(detail || (off && one.disabled) ? { detail: one.detail } : {}),
				...(off && one.disabled ? { disabled: true } : {})
			})),
			...props,
			...(help ? { help: content.help } : {}),
			...(error ? { error: content.error } : {}),
			...(name ? { name: content.label === 'Días' ? 'dias' : content.label.toLowerCase() } : {}),
			...(chosen ? (props.multiple ? { choices: content.chosen } : { choice: content.chosen[0] }) : {})
		};
	}
};
