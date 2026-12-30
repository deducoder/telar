import { written, type Attempt, type Chosen } from '../../attempt';

const city = {
	label: 'Ciudad',
	options: [
		{ value: 'comitan', label: 'Comitán' },
		{ value: 'guadalajara', label: 'Guadalajara' },
		{ value: 'merida', label: 'Mérida' },
		{ value: 'monterrey', label: 'Monterrey' },
		{ value: 'oaxaca', label: 'Oaxaca' },
		{ value: 'puebla', label: 'Puebla' },
		{ value: 'san-jose', label: 'San José del Cabo' },
		{ value: 'san-juan', label: 'San Juan Chamula' },
		{ value: 'san-luis', label: 'San Luis Potosí' },
		{ value: 'san-miguel', label: 'San Miguel de Allende' },
		{ value: 'tijuana', label: 'Tijuana' },
		{ value: 'zacatecas', label: 'Zacatecas' }
	],
	emptyLabel: written('(text) => `No hay ciudades con «${text}». Revisa cómo está escrita.`', (text: string) => `No hay ciudades con «${text}». Revisa cómo está escrita.`),
	countLabel: written("(count) => (count === 1 ? '1 ciudad' : `${count} ciudades`)", (count: number) => (count === 1 ? '1 ciudad' : `${count} ciudades`)),
	clearLabel: 'Quitar la ciudad'
};
const language = {
	label: 'Idioma',
	options: [
		{ value: 'de', label: 'Alemán' },
		{ value: 'ca', label: 'Catalán' },
		{ value: 'ko', label: 'Coreano' },
		{ value: 'es', label: 'Español' },
		{ value: 'fr', label: 'Francés' },
		{ value: 'en', label: 'Inglés' },
		{ value: 'it', label: 'Italiano' },
		{ value: 'ja', label: 'Japonés' },
		{ value: 'nah', label: 'Náhuatl' },
		{ value: 'pt', label: 'Portugués' }
	],
	emptyLabel: written('(text) => `No hay idiomas con «${text}». Revisa cómo está escrito.`', (text: string) => `No hay idiomas con «${text}». Revisa cómo está escrito.`),
	countLabel: written("(count) => (count === 1 ? '1 idioma' : `${count} idiomas`)", (count: number) => (count === 1 ? '1 idioma' : `${count} idiomas`)),
	clearLabel: 'Quitar el idioma'
};

/** What depends on what is looked for: the one chosen, the one that was saved and is not in the list, and what the field says. */
const words = {
	Ciudad: { chosen: 'oaxaca', saved: { value: 'tepic', valueLabel: 'Tepic' }, help: 'La ciudad donde vives.', error: 'Elige la ciudad donde vives.', checking: 'Revisando si llegamos…', success: 'Sí llegamos a esa ciudad.', searching: 'Buscando ciudades…' },
	Idioma: { chosen: 'es', saved: { value: 'gn', valueLabel: 'Guaraní' }, help: 'El idioma en que te escribimos.', error: 'Elige el idioma en que te escribimos.', checking: 'Guardando el idioma…', success: 'Te escribimos en ese idioma.', searching: 'Buscando idiomas…' }
};

export const attempt: Attempt = {
	// With what goes under the field, which comes and goes
	tall: 108,
	shape: 'Qué se busca',
	picks: [
		{ name: 'Qué se busca', prop: 'label, options, emptyLabel, countLabel, clearLabel', options: [['Una ciudad', city], ['Un idioma', language]] },
		{ name: 'Al abrir', prop: 'value, valueLabel', options: [['Sin elegir', {}], ['Con una elegida', { $chosen: true }], ['Una fuera de la lista', { $saved: true }]] },
		{ name: 'Respuesta', prop: 'error, checking, success', options: [['Ninguna', {}], ['Error', { error: true }], ['Revisando', { checking: true }], ['Correcto', { success: true }]] }
	],
	toggles: [
		{ name: 'Chico en computadora', prop: 'small', props: { small: true } },
		{ name: 'Ayuda', prop: 'help', props: { help: true }, on: true },
		{ name: 'Opcional', prop: 'optional', props: { optional: 'opcional' } },
		{ name: 'Buscando', prop: 'searching', props: { searching: true }, off: ({ pick }: Chosen) => pick['Al abrir'] !== 'Sin elegir' && 'Solo sin elegir' },
		{ name: 'Enviado', prop: 'submitted', props: { submitted: true }, on: true, off: ({ pick }: Chosen) => pick.Respuesta !== 'Error' && 'Solo con un error' },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: '.t-input',
		forms: [
			{ name: 'Vacío', props: city },
			{ name: 'Con una elegida', props: { ...city, value: 'oaxaca' } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'Elige otra ciudad.', submitted: true } },
			{ name: 'Revisando', props: { checking: 'Revisando si llegamos…' } },
			{ name: 'Correcto', props: { success: 'Sí llegamos.' } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	},
	make: ({ $chosen: chosen, $saved: saved, ...props }) => {
		const { chosen: value, saved: outside, ...says } = words[props.label as keyof typeof words];
		return {
			...props,
			// What a control turns on, said of what is looked for
			...Object.fromEntries(Object.entries(says).filter(([name]) => props[name])),
			...(props.help && props.disabled ? { help: 'Este dato no se puede cambiar.' } : {}),
			...(props.searching ? { options: [] } : {}),
			...(chosen ? { value } : saved ? outside : {})
		};
	}
};
