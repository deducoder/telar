import { written, type Attempt } from '../../attempt';

const digits = { accept: written('/[0-9]/', /[0-9]/), inputmode: 'numeric' };

export const attempt: Attempt = {
	// Its name, the boxes and one line under them
	tall: 126,
	picks: [
		{ name: 'Qué se acepta', prop: 'length, accept, inputmode', options: [['4 caracteres', {}], ['4 números', digits], ['6 números', { length: 6, ...digits }]] },
		{ name: 'Al abrir', prop: 'value', options: [['Vacío', {}], ['A la mitad', { $has: 2 }], ['Completo', { $has: 6 }]] },
		{
			name: 'Respuesta',
			prop: 'error, checking, success',
			options: [['Ninguna', {}], ['Error', { error: 'No hay nada con ese código.' }], ['Espera', { checking: 'Buscando el código…' }], ['Correcto', { success: 'Es el del mural del centro.' }]]
		}
	],
	toggles: [
		{ name: 'Con texto aparte', prop: 'describedby', props: { $apart: true }, off: ({ pick }) => pick.Respuesta !== 'Error' && 'Solo con un error' },
		{ name: 'Ayuda', prop: 'help', props: { $help: true }, on: true, off: (chosen) => chosen.pick.Respuesta === 'Error' && chosen.on['Con texto aparte'] && 'Ese texto toma su lugar' },
		{ name: 'Opcional', prop: 'optional', props: { optional: 'opcional' } },
		{ name: 'Va en un formulario', prop: 'name', props: { name: 'codigo' } }
	],
	make: ({ $has: has, $help: help, $apart: apart, ...props }) => ({
		...(has ? { value: (props.accept ? '730518' : '7F3K').slice(0, Math.min(has, props.length ?? 4)) } : {}),
		...(help ? { help: props.accept ? 'Solo números.' : 'Solo letras y números.' } : {}),
		...props,
		// The boxes only turn red: the text of the product says why
		...(apart ? { error: true, describedby: 'por-que' } : {})
	})
};
