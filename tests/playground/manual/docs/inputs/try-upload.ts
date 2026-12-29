import type { Attempt, Chosen } from '../../attempt';

const PHOTO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E";
const CROP = { title: 'Encuadra la foto', doneLabel: 'Usar foto', closeLabel: 'Cerrar', frameLabel: 'Mueve la foto', zoomInLabel: 'Acercar', zoomOutLabel: 'Alejar' };
const form = ({ pick }: Chosen) => pick['Dónde va'] !== 'Suelta';
const photo = ({ pick }: Chosen) => pick.Ahora === 'Con foto';

export const attempt: Attempt = {
	names: { PHOTO },
	shape: 'Dónde va',
	// The large one, with its name and two lines under it
	tall: 236,
	picks: [
		{ name: 'Ahora', prop: 'image, progress, error', options: [['Con foto', { image: PHOTO }], ['Vacía', {}], ['Subiendo', { progress: 40 }], ['Con error', { error: 'No se pudo subir. Revisa tu conexión.' }]] },
		{ name: 'Forma', prop: 'round, large, centered', options: [['Cuadro', {}], ['Al centro', { centered: true }], ['Grande', { large: true }], ['Redonda', { round: true }]], only: (chosen) => (form(chosen) ? ['Cuadro', 'Grande', 'Redonda'] : undefined) },
		{ name: 'Dónde va', prop: 'name, label', options: [['Suelta', {}], ['En un formulario', { name: 'foto', label: 'Foto del mural' }]] }
	],
	toggles: [
		{ name: 'Se encuadra', prop: 'crop', props: { crop: CROP }, off: ({ pick }) => pick.Forma !== 'Redonda' && 'Solo en la redonda' },
		{ name: 'Se puede quitar', prop: 'onremove', props: { removes: true }, on: true, off: (chosen) => (form(chosen) ? 'En un formulario no se quita' : !photo(chosen) ? 'Solo con foto' : chosen.on['Se cambia en otra página'] && 'Eso va en la otra página') },
		{ name: 'Se cambia en otra página', prop: 'href', props: { href: '#foto' }, off: (chosen) => (form(chosen) ? 'Solo suelta' : !photo(chosen) && 'Solo con foto') },
		{ name: 'Ayuda', prop: 'hint', props: { $hint: true }, on: true },
		{ name: 'Con un peso máximo', prop: 'maxBytes', props: { maxBytes: 5_000_000 }, on: true },
		{ name: 'Otra palabra al fallar', prop: 'retryLabel', props: { retryLabel: 'Reintentar' }, off: ({ pick }) => pick.Ahora !== 'Con error' && 'Solo con un error' },
		{ name: 'Se oye qué se agrega', prop: 'emptyAriaLabel', props: { emptyAriaLabel: 'Agregar foto del mural' }, off: ({ pick }) => pick.Ahora !== 'Vacía' && 'Solo vacía' },
		{ name: 'Desactivada', prop: 'disabled, disabledReason', props: { disabled: true, disabledReason: 'Se cambia cuando termine la votación.' }, off: (chosen) => !form(chosen) && 'Solo en un formulario' }
	],
	make: ({ $hint: hint, ...props }) => ({
		...props,
		...(hint ? { hint: props.maxBytes ? 'JPG o PNG, hasta 5 MB.' : 'JPG o PNG.' } : {}),
		accept: 'image/jpeg,image/png',
		emptyLabel: 'Agregar',
		editLabel: 'Cambiar',
		editAriaLabel: 'Cambiar foto',
		chooseAnotherLabel: 'Elegir otra',
		removeLabel: 'Quitar',
		progressLabel: 'Subiendo foto',
		rejectedText: props.maxBytes ? 'Ese archivo no es JPG o PNG, o pesa más de 5 MB.' : 'Ese archivo no es JPG o PNG.'
	})
};
