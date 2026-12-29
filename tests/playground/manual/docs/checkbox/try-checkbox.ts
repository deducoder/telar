import type { Attempt, Chosen } from '../../attempt';

export const attempt: Attempt = {
	// With links in two lines, its second line and its help
	tall: 118,
	picks: [],
	toggles: [
		{ name: 'Segunda línea', prop: 'detail', props: { $detail: true }, on: true },
		{ name: 'Con enlaces', prop: 'children', props: { links: true } },
		{ name: 'Marcada', prop: 'checked', props: { checked: true }, off: ({ on }: Chosen) => on.Error && 'El error es que falta marcarla' },
		{ name: 'Ayuda', prop: 'help', props: { help: 'Puedes cambiarlo después.' } },
		{ name: 'Error', prop: 'error', props: { $error: true } },
		{ name: 'Enviado', prop: 'submitted', props: { submitted: true }, on: true, off: ({ on }: Chosen) => !on.Error && 'Solo con un error' },
		{ name: 'Desactivada', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		// A marked one does not change under the pointer: only its focus is held
		control: '.t-check:is(:not(:checked), [name="focus"])',
		small: true,
		forms: [
			{ name: 'Sin marcar', props: { label: 'Sin marcar' } },
			{ name: 'Marcada', props: { label: 'Marcada', checked: true } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalada', held: 'is-hover' },
			{ name: 'Foco', held: 'is-focus', props: { name: 'focus' } },
			{ name: 'Error', props: { error: 'Falta algo.', submitted: true } },
			{ name: 'Desactivada', props: { disabled: true } }
		]
	},
	make: ({ $detail: detail, $error: error, ...props }) => {
		// What has to be accepted to go on: the others can be left without a mark
		const terms = error || props.links;
		return {
			label: props.links ? 'Acepto los términos y el aviso de privacidad' : terms ? 'Acepto los términos' : 'Guardar mis datos',
			...(detail ? { detail: props.disabled ? 'Primero inicia sesión.' : terms ? 'Se leen en dos minutos.' : 'Para no escribirlos la próxima vez.' } : {}),
			...props,
			...(error ? { error: 'Acepta los términos para continuar.' } : {})
		};
	}
};
