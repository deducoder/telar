import { drawnInThePage } from '../../drawn-in-the-page';
import { written, type Attempt, type Chosen } from '../../attempt';

type Step = 'month' | 'year' | 'years';

/** What the example says in each language. */
const words = {
	es: {
		first: 'Primer día',
		birthday: 'Cumpleaños',
		optional: 'opcional',
		help: 'El día en que empiezas.',
		birthdayHelp: 'Solo tú lo ves.',
		off: 'Este dato no se puede cambiar.',
		error: 'Elige otro día.',
		invalidText: written("(why) => (why === 'min' ? 'Elige del 10 de marzo en adelante.' : 'Elige hasta el 20 de marzo.')", (why: 'min' | 'max') => (why === 'min' ? 'Elige del 10 de marzo en adelante.' : 'Elige hasta el 20 de marzo.'))
	},
	en: {
		first: 'First day',
		birthday: 'Birthday',
		optional: 'optional',
		help: 'The day you start.',
		birthdayHelp: 'Only you can see it.',
		off: 'This cannot be changed.',
		error: 'Choose another day.',
		invalidText: written("(why) => (why === 'min' ? 'Choose March 10 or later.' : 'Choose March 20 or earlier.')", (why: 'min' | 'max') => (why === 'min' ? 'Choose March 10 or later.' : 'Choose March 20 or earlier.'))
	}
};
const english = {
	locale: 'en-US',
	placeholder: 'Choose a day',
	clearLabel: 'Clear',
	yearsLabel: 'Choose year',
	prevLabel: written("(step) => ({ month: 'Previous month', year: 'Previous year', years: '20 years back' })[step]", (step: Step) => ({ month: 'Previous month', year: 'Previous year', years: '20 years back' })[step]),
	nextLabel: written("(step) => ({ month: 'Next month', year: 'Next year', years: '20 years ahead' })[step]", (step: Step) => ({ month: 'Next month', year: 'Next year', years: '20 years ahead' })[step]),
	refusedText: 'Check this date.'
};

const field = drawnInThePage('.t-input:not([inert])');

export const attempt: Attempt = {
	// With what goes under the field, which comes and goes
	tall: 108,
	shape: 'Idioma',
	picks: [
		{ name: 'Al abrir', prop: 'label, value', options: [['Sin fecha', {}], ['Con una fecha', { value: '2027-03-16' }], ['Un cumpleaños', { value: '1994-05-14' }]] },
		{ name: 'Límites', prop: 'min, max, invalidText', options: [['Ninguno', {}], ['Del 10 al 20 de marzo', { min: '2027-03-10', max: '2027-03-20', invalidText: words.es.invalidText }], ['Hasta el 20 de marzo', { max: '2027-03-20', invalidText: words.es.invalidText }]] },
		{ name: 'Idioma', prop: 'locale, placeholder, clearLabel, yearsLabel, prevLabel, nextLabel, refusedText', options: [['Español', {}], ['Inglés', english]] }
	],
	toggles: [
		{ name: 'Chico en computadora', prop: 'small', props: { small: true } },
		{ name: 'Ayuda', prop: 'help', props: { help: true }, on: true },
		{ name: 'Opcional', prop: 'optional', props: { optional: true } },
		{ name: 'Error', prop: 'error', props: { error: true } },
		{ name: 'Enviado', prop: 'submitted', props: { submitted: true }, on: true, off: ({ pick, on }: Chosen) => !on.Error && pick['Límites'] === 'Ninguno' && 'Solo con un error o con límites' },
		{ name: 'Obligatorio', prop: 'required', props: { required: true } },
		{ name: 'Datos de su formulario', prop: 'name, form, id', props: { name: 'day', form: 'signup', id: 'signup-day' } },
		{ name: 'Apagado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		get control() {
			return field();
		},
		forms: [
			{ name: 'Vacío', props: { label: 'Primer día' } },
			{ name: 'Con una fecha', props: { label: 'Primer día', value: '2027-03-16' } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'Elige otro día.', submitted: true } },
			{ name: 'Apagado', props: { disabled: true } }
		]
	},
	make: (props) => {
		const says = words[props.locale ? 'en' : 'es'];
		const birthday = props.value === '1994-05-14';
		return {
			label: birthday ? says.birthday : says.first,
			...props,
			...(props.help ? { help: props.disabled ? says.off : birthday ? says.birthdayHelp : says.help } : {}),
			...(props.optional ? { optional: says.optional } : {}),
			...(props.error ? { error: says.error } : {}),
			...(props.invalidText ? { invalidText: says.invalidText } : {})
		};
	}
};
