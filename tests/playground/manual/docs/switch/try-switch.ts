import type { Attempt } from '../../attempt';

export const attempt: Attempt = {
	// With its second line and its error
	tall: 130,
	picks: [],
	toggles: [
		{ name: 'Segunda línea', prop: 'detail', props: { $detail: true }, on: true },
		{ name: 'Encendido', prop: 'checked', props: { checked: true }, on: true },
		{ name: 'Error', prop: 'error', props: { error: 'No se guardó. Prueba otra vez.' } },
		{ name: 'Apagado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: '.t-switch',
		forms: [
			{ name: 'Sin encender', props: {} },
			{ name: 'Encendido', props: { checked: true } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'No se guardó.' } },
			{ name: 'Apagado', props: { disabled: true } }
		]
	},
	make: ({ $detail: detail, ...props }) => ({
		...(detail ? { detail: props.disabled ? 'Primero confirma tu correo.' : 'Por correo, una vez al día.' } : {}),
		...props
	})
};
