import type { Attempt } from '../../attempt';

const link = (label: string) => ({ href: `#ensayo-${label.toLowerCase().replace(/\s+/g, '-')}`, label });
const make = (names: string[]) => ({ links: names.map(link) });

export const attempt: Attempt = {
	picks: [
		{ name: 'Enlaces', prop: 'links', options: [['Tres', make(['Resumen', 'Actividad', 'Ajustes'])], ['Dos', make(['Resumen', 'Actividad'])], ['Que no caben', make(['Resumen general', 'Actividad reciente', 'Archivos compartidos', 'Ajustes de la cuenta'])]] },
		{ name: 'Marcado', prop: 'current', options: [['El primero', { current: 0 }], ['El segundo', { current: 1 }], ['Ninguno', { current: -1 }]] }
	],
	toggles: [{ name: 'Sin paso al historial', prop: 'replace', props: { replace: true } }],
	make: (props) => ({ label: 'Secciones', ...props })
};
