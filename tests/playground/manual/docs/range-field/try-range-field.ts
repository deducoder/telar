import { written, type Attempt, type Chosen, type Props } from '../../attempt';

type Step = 'month' | 'year' | 'years';

/** What the example of a type says in one language. */
interface Words {
	label: string;
	help: string;
	startLabel: string;
	endLabel: string;
	error: string;
	invalid: string;
	invalidText: () => string;
}
/** A type of datum: its two ends, one that is out of its limits, the limits, and what it says. */
interface Kind {
	numeric: boolean;
	ends: [unknown, unknown];
	outside: unknown;
	limits: [unknown, unknown];
	es: Words;
	en: Words;
}
const from = { startLabel: 'Desde', endLabel: 'Hasta' };
const fromEn = { startLabel: 'From', endLabel: 'To' };
const says = (text: string) => written(`() => '${text}'`, () => text);

const kinds: Record<string, Kind> = {
	date: {
		numeric: false, ends: ['2026-12-14', '2026-12-18'], outside: '2027-01-15', limits: ['2026-12-01', '2026-12-31'],
		es: { label: 'Vigencia', help: 'Los días en que se puede usar.', startLabel: 'Inicio', endLabel: 'Fin', error: 'El fin no puede ir antes del inicio.', invalid: 'Se encima con otra vigencia.', invalidText: says('Elige un día de diciembre de 2026.') },
		en: { label: 'Valid dates', help: 'The days it can be used.', startLabel: 'Start', endLabel: 'End', error: 'The end cannot go before the start.', invalid: 'It overlaps with other dates.', invalidText: says('Choose a day of December 2026.') }
	},
	time: {
		numeric: false, ends: ['09:00', '13:00'], outside: '21:00', limits: ['08:00', '20:00'],
		es: { label: 'Horario de atención', help: 'Las horas en que contestas.', ...from, error: 'La hora final no puede ir antes de la inicial.', invalid: 'Se encima con el turno de la tarde.', invalidText: says('Elige de 08:00 a 20:00.') },
		en: { label: 'Opening hours', help: 'The hours you answer.', ...fromEn, error: 'The end cannot go before the start.', invalid: 'It overlaps with the afternoon shift.', invalidText: says('Choose from 08:00 to 20:00.') }
	},
	quantity: {
		numeric: true, ends: [2, 8], outside: 30, limits: [1, 20],
		es: { label: 'Personas por grupo', help: 'Cuántas caben en cada uno.', startLabel: 'Mínimo', endLabel: 'Máximo', error: 'El mínimo no puede pasar del máximo.', invalid: 'Ya tienes un grupo así.', invalidText: says('Escribe un número del 1 al 20.') },
		en: { label: 'People per group', help: 'How many fit in each one.', startLabel: 'Least', endLabel: 'Most', error: 'The least cannot be more than the most.', invalid: 'You already have a group like this.', invalidText: says('Write a number from 1 to 20.') }
	},
	number: {
		numeric: true, ends: [1000, 12500], outside: 90000, limits: [0, 50000],
		es: { label: 'Habitantes', help: 'Los que viven en la ciudad.', ...from, error: 'El final no puede ser menor que el inicio.', invalid: 'No hay ciudades de ese tamaño.', invalidText: says('Escribe un número del 0 al 50,000.') },
		en: { label: 'Inhabitants', help: 'How many live in the city.', ...fromEn, error: 'The end cannot be less than the start.', invalid: 'No city has that size.', invalidText: says('Write a number from 0 to 50,000.') }
	},
	money: {
		numeric: true, ends: [150, 900], outside: 9000, limits: [0, 5000],
		es: { label: 'Precio', help: 'Lo que quieres gastar.', ...from, error: 'El final no puede ser menor que el inicio.', invalid: 'No hay nada con ese precio.', invalidText: says('Escribe un precio de 0 a 5,000.') },
		en: { label: 'Price', help: 'What you want to spend.', ...fromEn, error: 'The end cannot be less than the start.', invalid: 'Nothing has that price.', invalidText: says('Write a price from 0 to 5,000.') }
	},
	percent: {
		numeric: true, ends: [10, 25], outside: 120, limits: [0, 100],
		es: { label: 'Descuento', help: 'Lo que se quita al total.', ...from, error: 'El final no puede ser menor que el inicio.', invalid: 'Ya tienes un descuento así.', invalidText: says('Escribe un número del 0 al 100.') },
		en: { label: 'Discount', help: 'What is taken from the total.', ...fromEn, error: 'The end cannot be less than the start.', invalid: 'You already have a discount like this.', invalidText: says('Write a number from 0 to 100.') }
	}
};

/** The words of each piece in English, by the types that say them. */
const english: Record<string, Props> = {
	date: {
		locale: 'en-US',
		placeholder: 'Choose a day',
		yearsLabel: 'Choose year',
		prevLabel: written("(step) => ({ month: 'Previous month', year: 'Previous year', years: '20 years back' })[step]", (step: Step) => ({ month: 'Previous month', year: 'Previous year', years: '20 years back' })[step]),
		nextLabel: written("(step) => ({ month: 'Next month', year: 'Next year', years: '20 years ahead' })[step]", (step: Step) => ({ month: 'Next month', year: 'Next year', years: '20 years ahead' })[step]),
		refusedText: 'Check this date.'
	},
	time: { placeholder: 'Choose a time', hourLabel: 'Hour', minuteLabel: 'Minute' }
};

const type = ({ pick }: Chosen) => pick.Tipo;
const only = (...names: string[]) => (chosen: Chosen) => !names.includes(type(chosen)) && `Solo en ${names.join(' y ').toLowerCase()}`;
const noLimits = ({ on }: Chosen) => !on['Con límites'];

export const attempt: Attempt = {
	// With what goes under the boxes, which comes and goes
	tall: 126,
	shape: 'Tipo',
	wide: true,
	picks: [
		{ name: 'Tipo', prop: 'type, startLabel, endLabel', options: [['Hora', { type: 'time' }], ['Fecha', { type: 'date' }], ['Cantidad', { type: 'quantity' }], ['Número', { type: 'number' }], ['Monto', { type: 'money' }], ['Porcentaje', { type: 'percent' }]] },
		{
			name: 'Al abrir',
			prop: 'start, end, error',
			options: [['Bien', {}], ['El fin antes del inicio', { $ends: 'crossed' }], ['El fin fuera de los límites', { $ends: 'outside' }], ['Sin nada', { $ends: 'empty' }]],
			only: (chosen) => ['Bien', 'El fin antes del inicio', ...(noLimits(chosen) || type(chosen) === 'Cantidad' ? [] : ['El fin fuera de los límites']), ...(type(chosen) === 'Cantidad' ? [] : ['Sin nada'])]
		},
		{ name: 'De cuánto en cuánto', prop: 'step', options: [['1', {}], ['5', { step: 5 }], ['15', { step: 15 }]], off: only('Hora', 'Cantidad') },
		{ name: 'Cómo se ve la hora', prop: 'hourCycle', options: [['24 horas', {}], ['Con am y pm', { hourCycle: 12 }]], off: only('Hora') },
		{ name: 'Decimales', prop: 'decimals', options: [['Ninguno', {}], ['2', { decimals: 2 }]], off: only('Número', 'Porcentaje') },
		{ name: 'Moneda', prop: 'currency, showCurrency', options: [['Pesos', {}], ['Pesos, con su clave', { showCurrency: true }], ['Dólares, con su clave', { currency: 'USD', showCurrency: true }]], off: only('Monto') },
		{ name: 'Idioma', prop: 'label, separator, placeholder, decreaseLabel, increaseLabel, hourLabel, minuteLabel, locale, yearsLabel, prevLabel, nextLabel, refusedText', options: [['Español', {}], ['Inglés', { $english: true }]] }
	],
	toggles: [
		{ name: 'Chico en computadora', prop: 'small', props: { small: true } },
		{ name: 'Ayuda', prop: 'help', props: { $help: true }, on: true },
		{ name: 'Opcional', prop: 'optional, clearLabel', props: { $optional: true } },
		{ name: 'Con límites', prop: 'min, max, invalidText', props: { $limits: true } },
		{ name: 'Enviado', prop: 'submitted', props: { submitted: true }, on: true, off: ({ pick }: Chosen) => !pick['Al abrir'].startsWith('El fin') && 'Solo con un error' },
		{ name: 'Lo marca el producto', prop: 'invalid', props: { $invalid: true } },
		{ name: 'Con «Quitar»', prop: 'labelledby', props: { $apart: true }, off: ({ pick, on }: Chosen) => (pick.Idioma === 'Inglés' ? 'Aquí solo en español' : on.Opcional && 'Aquí solo sin lo opcional') },
		{ name: 'Obligatorio', prop: 'required', props: { required: true }, off: (chosen) => type(chosen) === 'Cantidad' && 'Siempre lleva su número' },
		{ name: 'Datos de su formulario', prop: 'startName, endName, form', props: { startName: 'from', endName: 'to', form: 'filters' } },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: '.t-range > div:first-child .t-input',
		forms: [
			{ name: 'Con un inicio y un fin', props: { type: 'percent', numeric: true, label: 'Descuento', ...from, separator: 'a', error: 'Revisa el periodo.', least: 10, most: 25 } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { least: 9, most: 4, submitted: true } },
			{ name: 'Una sola mal', props: { most: 200, max: 100, invalidText: () => 'Hasta 100.', submitted: true } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	},
	make: ({ $ends: ends, $english: inEnglish, $help: help, $optional: optional, $limits: limits, $invalid: invalid, $apart: apart, ...props }) => {
		const kind = kinds[props.type];
		const { label, help: about, invalid: overlap, invalidText, ...words } = kind[inEnglish ? 'en' : 'es'];
		const [first, last] = ends === 'crossed' ? [...kind.ends].reverse() : ends === 'outside' ? [kind.ends[0], kind.outside] : ends === 'empty' ? [undefined, undefined] : kind.ends;
		const both = first === undefined ? {} : kind.numeric ? { least: first, most: last } : { start: first, end: last };
		return {
			...(apart ? { apart: label, labelledby: 'period' } : { label }),
			...(kind.numeric ? { numeric: true } : {}),
			...props,
			...(help ? { help: props.disabled ? (inEnglish ? 'This cannot be changed.' : 'Este dato no se puede cambiar.') : about } : {}),
			...(optional ? { optional: inEnglish ? 'optional' : 'opcional', ...(inEnglish && !kind.numeric ? { clearLabel: 'Clear' } : {}) } : {}),
			...words,
			separator: inEnglish ? 'to' : 'a',
			...(props.type === 'quantity' ? (inEnglish ? { decreaseLabel: 'Less', increaseLabel: 'More' } : { decreaseLabel: 'Menos', increaseLabel: 'Más' }) : {}),
			...(inEnglish ? english[props.type] : {}),
			...(limits ? { min: kind.limits[0], max: kind.limits[1], invalidText } : {}),
			...(invalid ? { invalid: overlap } : {}),
			...both
		};
	}
};
