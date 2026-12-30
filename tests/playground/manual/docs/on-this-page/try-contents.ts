import { written, type Attempt, type Props } from '../../attempt';

const page = (title: string) => ({ title, href: `#ensayo-${title.toLowerCase().replace(/\s+/g, '-')}` });
const make = ({ $named, $own, ...props }: Props) => ({
	label: 'Documentación',
	items: [
		page('Inicio'),
		{
			title: 'Guías',
			...($own ? { href: '#ensayo-guias' } : {}),
			groups: $named
				? [{ label: 'Primeros pasos', pages: ['Crear una cuenta', 'Invitar a tu equipo con un nombre muy largo'].map(page) }, { label: 'Ajustes', pages: ['Idioma', 'Avisos'].map(page) }]
				: [{ pages: ['Crear una cuenta', 'Idioma', 'Avisos'].map(page) }]
		},
		{ title: 'Referencia', groups: [{ pages: ['Términos', 'Contacto'].map(page) }] }
	],
	...($own ? { openLabel: written('(section) => `Páginas de ${section}`', (section: string) => `Páginas de ${section}`) } : {}),
	...props
});

export const attempt: Attempt = {
	tall: 440,
	picks: [{ name: 'Abierta', prop: 'current', options: [['Idioma', { current: '#ensayo-idioma' }], ['Inicio', { current: '#ensayo-inicio' }], ['Ninguna', {}]] }],
	toggles: [
		{ name: 'Grupos con nombre', prop: 'items', props: { $named: true }, on: true },
		{ name: 'Sección con su página', prop: 'items', props: { $own: true } }
	],
	make
};
