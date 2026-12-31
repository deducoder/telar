import type { Attempt } from '../../attempt';

const levels = (...names: string[]) => names.map((label, i) => ({ label, href: `#nivel-${i + 1}` }));
const LONG = 'Restauración del mural de la fachada norte del mercado, segunda etapa';
const three = levels('Proyectos', 'Contratos', 'Pagos');

export const attempt: Attempt = {
	// The title under the route is no prop: it says where the route ends
	parts: ['title'],
	picks: [
		{ name: 'Niveles', prop: 'items', options: [['Tres', { items: three, title: 'payments' }], ['Seis', { items: levels('Inicio', 'Proyectos', '2026', 'Jalisco', 'Contratos', 'Pagos'), title: 'payments' }], ['Nombre largo', { items: levels('Proyectos', 'Jalisco', 'Contratos', LONG), title: 'mural' }]] }
	],
	toggles: [],
	make: (props) => ({ ...props, label: 'Dónde estás' }),
	states: {
		control: 'a',
		forms: [{ name: 'Un nivel de arriba', props: { items: levels('Proyectos', 'Pagos'), label: 'Dónde estás', title: 'payments' } }],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }]
	}
};
