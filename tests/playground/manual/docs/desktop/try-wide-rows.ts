import type { Attempt, Props } from '../../attempt';

const row = (id: string, name: string, section: string, price: string) => ({ id, href: `#${id}`, cells: { name, section, price } });
const rows = [row('e-001', 'Elemento uno', 'Sección uno', '$18'), row('e-002', 'Elemento dos', 'Sección uno', '$35'), row('e-003', 'Elemento tres', 'Sección dos', '$45')];
const all = [{ key: 'name', label: 'Nombre' }, { key: 'section', label: 'Sección' }, { key: 'price', label: 'Precio', numeric: true }];

const make = ({ $two, ...props }: Props) => ({
	label: 'Elementos',
	columns: $two ? [all[0], all[2]] : all,
	cols: $two ? 'minmax(0,1fr) 96px 24px' : 'minmax(0,2fr) minmax(0,1fr) 96px 24px',
	...props
});

export const attempt: Attempt = {
	tall: 260,
	wide: true,
	picks: [
		{ name: 'Columnas', prop: 'columns, cols', options: [['Tres', {}], ['Dos', { $two: true }]] },
		{ name: 'Filas', prop: 'rows', options: [['Tres', { rows }], ['Una', { rows: rows.slice(0, 1) }], ['Con nota', { rows: rows.map((one, i) => (i ? one : { ...one, note: 'E-001' })) }]] },
		{ name: 'Elegida', prop: 'current', options: [['Ninguna', { current: '' }], ['La primera', { current: 'e-001' }]] }
	],
	toggles: [],
	make
};
