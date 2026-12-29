import type { Attempt, Chosen } from '../../attempt';

const icon = ({ on }: Chosen) => on['Solo el ícono'];
const empty = ({ pick }: Chosen) => pick['Texto que copia'] === 'Vacío';

export const attempt: Attempt = {
	tall: 48,
	picks: [
		{ name: 'Texto que copia', prop: 'value', options: [['Un correo', { value: 'hola@ejemplo.com' }], ['Vacío', { value: '' }]] },
		{ name: 'Jerarquía', prop: 'variant', options: [['La de siempre', {}], ['Primaria', { variant: 'primary' }], ['Tonal', { variant: 'tonal' }], ['Secundaria', { variant: 'secondary' }], ['Sin relleno', { variant: 'text' }]] },
		{ name: 'Tamaño', prop: 'small', options: [['48', {}], ['40', { small: true }]], off: (chosen) => icon(chosen) && 'El de ícono mide 44' }
	],
	toggles: [
		{ name: 'Solo el ícono', prop: 'iconOnly', props: { iconOnly: true } },
		{ name: 'Otra respuesta al copiar', prop: 'copiedLabel', props: { copiedLabel: 'Correo copiado' }, off: (chosen) => empty(chosen) && 'Solo si hay qué copiar' },
		{ name: 'Otra respuesta si no pudo', prop: 'errorLabel', props: { errorLabel: 'Cópialo a mano' }, off: (chosen) => !empty(chosen) && 'Solo con el texto vacío' }
	],
	states: {
		control: '.t-btn, .t-iconbtn',
		words: true,
		forms: [
			{ name: 'Con texto', props: { value: 'hola@ejemplo.com', label: 'Copiar correo' } },
			{ name: 'Solo ícono', props: { value: 'hola@ejemplo.com', label: 'Copiar correo', iconOnly: true } }
		],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }]
	},
	// With only its icon nobody sees what it says: its name tells what it copies
	make: (props) => ({ ...props, label: props.iconOnly ? 'Copiar correo' : 'Copiar' })
};
