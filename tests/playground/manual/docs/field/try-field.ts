import { written, type Attempt, type Chosen, type Props } from '../../attempt';

const HOME = 'M240-200h120v-240h240v240h120v-360L480-740 240-560v360Zm-80 80v-480l320-240 320 240v480H520v-240h-80v240H160Zm320-350Z';
const MAIL = 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z';
const CALL = 'M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12ZM241-600l66-66-17-94h-89q5 41 14 81t26 79Zm358 358q39 17 79.5 27t81.5 13v-88l-94-19-67 67ZM241-600Zm358 358Z';

/** What each type is asked for: its name, its help, something written in it and what is wrong with it. */
const TYPES: Record<string, { type?: string; label: string; help: string; has: string | number; wrong: string; icon?: string; prefix?: string }> = {
	Texto: { label: 'Dirección', help: 'Calle y número.', has: 'Calle Dos 34', wrong: 'Falta el número.', icon: HOME },
	Correo: { type: 'email', label: 'Correo', help: 'Ahí te llegan los avisos.', has: 'hola@ejemplo.com', wrong: 'Ese correo no existe.', icon: MAIL },
	'Sitio web': { type: 'url', label: 'Sitio web', help: 'El de tu proyecto.', has: 'https://ejemplo.com', wrong: 'Esa página no abre.' },
	Teléfono: { type: 'tel', label: 'Teléfono', help: 'Con diez números.', has: '55 1234 5678', wrong: 'Falta un número.', icon: CALL, prefix: '+52' },
	Número: { type: 'number', label: 'Superficie', help: 'La de todo el terreno.', has: 12500, wrong: 'Es más que el terreno.' },
	Monto: { type: 'money', label: 'Presupuesto', help: 'Con centavos, si los tiene.', has: 1250.5, wrong: 'Pasa de lo que tienes.' },
	Porcentaje: { type: 'percent', label: 'Avance', help: 'Lo que ya está hecho.', has: 15, wrong: 'Falta avanzar más.' },
	Contraseña: { type: 'password', label: 'Contraseña nueva', help: 'Usa 8 caracteres o más.', has: 'mural-2026', wrong: 'Usa 8 caracteres o más.' },
	Búsqueda: { type: 'search', label: 'Buscar', help: 'Por nombre o por folio.', has: 'mural', wrong: 'No hay nada con ese nombre.' }
};
const NUMERIC = ['Número', 'Monto', 'Porcentaje'];
const type = ({ pick }: Chosen) => pick.Tipo;
const numeric = (chosen: Chosen) => NUMERIC.includes(type(chosen));
const own = (chosen: Chosen) => ['Contraseña', 'Búsqueda'].includes(type(chosen));
const amounts = (chosen: Chosen) => !numeric(chosen) && 'Solo en un número';

export const attempt: Attempt = {
	names: { HOME, MAIL, CALL },
	shape: 'Tipo',
	// Its name, the field and one line under it
	tall: 114,
	picks: [
		{ name: 'Tipo', prop: 'type', options: Object.keys(TYPES).map((name) => [name, { $type: name }]) },
		{ name: 'Al abrir', prop: 'value', options: [['Vacío', {}], ['Con algo escrito', { $has: true }]] },
		{
			name: 'Al inicio',
			prop: 'icon, prefix',
			options: [['Nada', {}], ['Un ícono', { $starts: 'icon' }], ['Un prefijo', { $starts: 'prefix' }]],
			only: (chosen) => (TYPES[type(chosen)].prefix ? undefined : ['Nada', 'Un ícono']),
			off: (chosen) => (['Monto', 'Búsqueda'].includes(type(chosen)) ? 'Ya trae lo suyo' : !TYPES[type(chosen)].icon && 'Aquí no ayuda')
		},
		{
			name: 'Al final',
			prop: 'suffix, action',
			options: [['Nada', {}], ['Una unidad', { suffix: 'm²' }], ['Un botón', { ends: 'button' }]],
			only: (chosen) => ['Nada', type(chosen) === 'Número' ? 'Una unidad' : 'Un botón'],
			off: (chosen) => !['Texto', 'Número'].includes(type(chosen)) && (['Porcentaje', 'Contraseña', 'Búsqueda'].includes(type(chosen)) ? 'Ya trae lo suyo' : 'Aquí no hace falta')
		},
		{ name: 'Moneda', prop: 'currency, showCurrency', options: [['Pesos', {}], ['Dólares, con su clave', { currency: 'USD', showCurrency: true }]], off: (chosen) => type(chosen) !== 'Monto' && 'Solo en un monto' },
		{ name: 'Respuesta', prop: 'error, checking, success, submitted', options: [['Ninguna', {}], ['Error', { $error: true, submitted: true }], ['Error al salir', { $error: true }], ['Espera', { checking: 'Revisando…' }], ['Correcto', { success: 'Sí se puede usar.' }]] }
	],
	toggles: [
		{ name: 'Chico en computadora', prop: 'small', props: { small: true } },
		{ name: 'Ayuda', prop: 'help', props: { $help: true }, on: true },
		{ name: 'Opcional', prop: 'optional', props: { optional: 'opcional' } },
		{ name: 'Contador', prop: 'count', props: { maxlength: 40, count: written('(written, max) => `${written} de ${max}`', (written: number, max?: number) => `${written} de ${max}`) }, off: (chosen) => (numeric(chosen) || own(chosen)) && 'Solo en un texto con máximo' },
		{ name: 'Con límites', prop: 'min, max, decimals', props: { $limits: true }, off: amounts },
		{
			name: 'Dice qué corregir',
			prop: 'invalidText',
			props: { invalidText: written("(why) => (why === 'format' ? 'Escribe un número.' : 'Ese número no se puede usar.')", (why: string) => (why === 'format' ? 'Escribe un número.' : 'Ese número no se puede usar.')) },
			on: true,
			off: amounts
		},
		{ name: 'Otros nombres en su botón', prop: 'clearLabel, showLabel, hideLabel', props: { $names: true }, off: (chosen) => !own(chosen) && 'Solo contraseña o búsqueda' },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } }
	],
	states: {
		control: '.t-input',
		forms: [
			{ name: 'Texto', props: { label: 'Nombre', help: 'El de tu mural.', value: 'Mural' } },
			{ name: 'Con lo que trae', props: { type: 'percent', label: 'Avance', help: 'Lo hecho.', amount: 15, ends: 'number' } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Error', props: { error: 'Revisa este dato.', submitted: true } },
			{ name: 'Revisando', props: { checking: 'Revisando…' } },
			{ name: 'Correcto', props: { success: 'Sí se puede usar.' } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	},
	make: ({ $type: name, $has: has, $starts: starts, $error: error, $help: help, $names: names, $limits: limits, ...props }) => {
		const one = TYPES[name];
		const given: Props = { ...(one.type ? { type: one.type } : {}), label: one.label, ...(help ? { help: one.help } : {}), ...props };
		if (starts) given[starts] = one[starts as 'icon' | 'prefix'];
		if (error) given.error = one.wrong;
		if (limits) Object.assign(given, { min: 1, max: name === 'Porcentaje' ? 100 : 100000 }, name === 'Monto' ? {} : { decimals: 1 }); // The ones of an amount are of its currency
		if (names) Object.assign(given, one.type === 'search' ? { clearLabel: 'Quitar lo escrito' } : { showLabel: 'Ver contraseña', hideLabel: 'Esconder contraseña' });
		if (NUMERIC.includes(name)) return { ...given, ends: 'number', ...(has ? { amount: one.has } : {}) };
		return { ...given, ...(has ? { value: one.has } : {}) };
	}
};
