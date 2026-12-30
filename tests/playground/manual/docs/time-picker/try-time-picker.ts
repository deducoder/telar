import { drawnInThePage } from '../../drawn-in-the-page';
import { written, type Attempt, type Chosen } from '../../attempt';

/** What the example says in each language. */
const words = {
	es: { label: 'Hora de inicio', optional: 'opcional', help: 'La hora en que empiezas.', off: 'Este dato no se puede cambiar.', error: 'Elige otra hora.', invalidText: written("(why) => (why === 'format' ? 'Escribe una hora, como 10:30.' : why === 'step' ? 'Elige una de la lista.' : 'A esa hora no abrimos.')", (why: string) => (why === 'format' ? 'Escribe una hora, como 10:30.' : why === 'step' ? 'Elige una de la lista.' : 'A esa hora no abrimos.')) },
	en: { label: 'Start time', optional: 'optional', help: 'The time you start.', off: 'This cannot be changed.', error: 'Choose another time.', invalidText: written("(why) => (why === 'format' ? 'Write a time, like 10:30.' : why === 'step' ? 'Choose one of the list.' : 'We are closed at that time.')", (why: string) => (why === 'format' ? 'Write a time, like 10:30.' : why === 'step' ? 'Choose one of the list.' : 'We are closed at that time.')) }
};
const english = { placeholder: 'Choose a time', clearLabel: 'Clear', hourLabel: 'Hour', minuteLabel: 'Minute' };

const field = drawnInThePage('.t-input:not([inert])');

export const attempt: Attempt = {
	// With what goes under the field, which comes and goes
	tall: 108,
	picks: [
		{ name: 'Al abrir', prop: 'value', options: [['Con una hora', { value: '10:00' }], ['Sin hora', {}]] },
		{ name: 'Cada cuántos minutos', prop: 'step', options: [['1', {}], ...([5, 10, 15, 20, 30] as const).map((step): [string, { step: number }] => [`${step}`, { step }])] },
		{ name: 'Horario', prop: 'min, max', options: [['Todo el día', {}], ['De 09:00 a 18:00', { min: '09:00', max: '18:00' }], ['De 09:00 a 12:00', { min: '09:00', max: '12:00' }], ['De 18:00 a 02:00', { min: '18:00', max: '02:00' }]] },
		{ name: 'Cómo se ve', prop: 'hourCycle', options: [['24 horas', {}], ['Con am y pm', { hourCycle: 12 }]] },
		{ name: 'Idioma', prop: 'label, placeholder, clearLabel, hourLabel, minuteLabel', options: [['Español', {}], ['Inglés', english]] }
	],
	toggles: [
		{ name: 'Chico en computadora', prop: 'small', props: { small: true } },
		{ name: 'Ayuda', prop: 'help', props: { help: true }, on: true },
		{ name: 'Opcional', prop: 'optional', props: { optional: true } },
		{ name: 'Error', prop: 'error', props: { error: true } },
		{ name: 'Tu aviso de una hora que no va', prop: 'invalidText', props: { invalidText: words.es.invalidText } },
		{ name: 'Enviado', prop: 'submitted', props: { submitted: true }, on: true, off: ({ on }: Chosen) => !on.Error && 'Solo con un error' },
		{ name: 'Obligatorio', prop: 'required', props: { required: true } },
		{ name: 'Datos de su formulario', prop: 'name, form, id', props: { name: 'start', form: 'signup', id: 'signup-start' } },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		get control() {
			return field();
		},
		forms: [
			{ name: 'Vacío', props: { label: 'Hora de inicio' } },
			{ name: 'Con una hora', props: { label: 'Hora de inicio', value: '10:30' } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'Elige otra hora.', submitted: true } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	},
	make: (props) => {
		const says = words[props.placeholder ? 'en' : 'es'];
		return {
			label: says.label,
			...props,
			// A time of its own hours
			...(props.value && props.min === '18:00' ? { value: '21:00' } : {}),
			...Object.fromEntries((['help', 'optional', 'error', 'invalidText'] as const).filter((name) => props[name]).map((name) => [name, says[name]])),
			...(props.help && props.disabled ? { help: says.off } : {})
		};
	}
};
