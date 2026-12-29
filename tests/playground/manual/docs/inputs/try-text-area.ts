import { written, type Attempt } from '../../attempt';

const LONG = 'Quedamos de vernos el sábado para pintar la barda. Hay que llevar guantes, ropa que se pueda ensuciar y algo para taparse del sol. Las brochas y la pintura ya están en la bodega. Si llueve, lo pasamos al domingo a la misma hora. Avisen a los vecinos, porque ese día no se podrán estacionar en esa calle.';

export const attempt: Attempt = {
	// As tall as it grows, with its name and one line under it
	tall: 302,
	picks: [
		{ name: 'Al abrir', prop: 'value', options: [['Vacío', {}], ['Con algo escrito', { value: 'Nos vemos el sábado.' }], ['Con un texto largo', { value: LONG }]] },
		{ name: 'Respuesta', prop: 'error, checking, success, submitted', options: [['Ninguna', {}], ['Error', { error: 'Escribe cuándo se ven.', submitted: true }], ['Error al salir', { error: 'Escribe cuándo se ven.' }], ['Espera', { checking: 'Guardando…' }], ['Correcto', { success: 'Ya la ve tu equipo.' }]] }
	],
	toggles: [
		{ name: 'Ayuda', prop: 'help', props: { help: 'Solo las ve tu equipo.' }, on: true },
		{ name: 'Opcional', prop: 'optional', props: { optional: 'opcional' } },
		{ name: 'Contador', prop: 'count', props: { maxlength: 400, count: written('(written, max) => `${written} de ${max}`', (written: number, max?: number) => `${written} de ${max}`) } },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: '.t-area',
		forms: [{ name: 'Con algo escrito', props: { value: 'Nos vemos el sábado.', help: 'Solo las ve tu equipo.' } }],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'Escribe cuándo se ven.', submitted: true } },
			{ name: 'Revisando', props: { checking: 'Guardando…' } },
			{ name: 'Correcto', props: { success: 'Ya la ve tu equipo.' } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	}
};
