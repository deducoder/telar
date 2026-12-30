import type { Attempt, Chosen } from '../../attempt';

type Option = Record<string, string | boolean>;
const LOOKS: Record<string, { label: string; name: string; options: Option[] }> = {
	segmented: { label: 'Vista', name: 'vista', options: [{ value: 'dia', label: 'Día' }, { value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mes' }] },
	swatches: { label: 'Color', name: 'color', options: [{ value: 'azul', label: 'Azul', color: '#243e92' }, { value: 'verde', label: 'Verde', color: '#3d5a3a' }, { value: 'vino', label: 'Vino', color: '#8a1f3d' }] },
	tiles: { label: 'Letra', name: 'letra', options: [{ value: 'serif', label: 'Serif', sample: 'Aa', font: 'var(--font-title)' }, { value: 'sans', label: 'Sans', sample: 'Aa', font: 'var(--font-text)' }, { value: 'mono', label: 'Mono', sample: 'Aa', font: 'var(--font-mono)' }] }
};
// Two of each in the table, where the columns are narrow. Each form has its own name, since radios of one name share what is chosen
const given = (kind: string) => ({ label: LOOKS[kind].label, name: `${LOOKS[kind].name}-foco`, options: LOOKS[kind].options.slice(0, 2), value: LOOKS[kind].options[0].value, ...(kind === 'segmented' ? {} : { kind }) });
const button = { name: undefined };

export const attempt: Attempt = {
	shape: 'Forma',
	tall: 96,
	picks: [
		{ name: 'Forma', prop: 'kind, options.color, options.sample', options: [['Segmentado', {}], ['Muestras', { kind: 'swatches' }], ['Mosaicos', { kind: 'tiles' }]] },
		{ name: 'Al abrir', prop: 'value', options: [['La primera', {}], ['La segunda', { $second: true }]] }
	],
	toggles: [
		{ name: 'Cada una en su letra', prop: 'options.font', props: { $font: true }, on: true, off: ({ pick }: Chosen) => pick.Forma !== 'Mosaicos' && 'Solo en los mosaicos' },
		{ name: 'Una apagada', prop: 'options.disabled', props: { $off: true } },
		{ name: 'En un formulario', prop: 'name', props: { $name: true } }
	],
	states: {
		// One that is not chosen, or the radio that each one carries in a form
		control: 'button:nth-of-type(2), label:nth-of-type(2) > input',
		forms: [
			{ name: 'Segmentado', props: given('segmented'), without: ['Apagado'] },
			{ name: 'Muestras', props: given('swatches'), without: ['Señalado'] },
			{ name: 'Mosaicos', props: given('tiles') }
		],
		rows: [
			{ name: 'Reposo', props: button },
			{ name: 'Señalado', held: 'is-hover', props: button },
			{ name: 'Presionado', held: 'is-active', props: button },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Apagado', props: ({ options }) => ({ ...button, options: options.map((one: object, at: number) => ({ ...one, disabled: at === 1 })) }) }
		]
	},
	make: ({ $second: second, $font: font, $off: off, $name: name, ...props }) => {
		const { label, name: sent, options } = LOOKS[props.kind ?? 'segmented'];
		return {
			label,
			...props,
			options: options.map(({ font: family, ...one }, at) => ({ ...one, ...(family && font ? { font: family } : {}), ...(off && at === 2 ? { disabled: true } : {}) })),
			...(name ? { name: sent } : {}),
			value: options[second ? 1 : 0].value
		};
	}
};
