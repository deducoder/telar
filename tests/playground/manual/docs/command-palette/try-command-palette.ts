import { written, type Attempt } from '../../attempt';

const PAGE = 'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520ZM240-800v200-200 640-640Z';
const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';

const spanish = {
	label: 'Buscar en Ventas',
	placeholder: 'Buscar o ejecutar',
	closeLabel: 'Cerrar',
	bestLabel: 'Mejor resultado',
	recentLabel: 'Recientes',
	actionsLabel: 'Acciones',
	shortcutsLabel: 'Ir a',
	noResultsLabel: written('(text) => `Sin resultados para «${text}»`', (text: string) => `Sin resultados para «${text}»`)
};
const own = {
	label: 'Buscar en Ventas',
	placeholder: '¿Qué necesitas?',
	closeLabel: 'Salir',
	bestLabel: 'Lo más parecido',
	recentLabel: 'Lo último que abriste',
	actionsLabel: 'Haz algo',
	shortcutsLabel: 'Ve a',
	noResultsLabel: written('(text) => `No encontramos «${text}»`', (text: string) => `No encontramos «${text}»`)
};

export const attempt: Attempt = {
	names: { PAGE, ADD },
	drawn: 440,
	picks: [
		{ name: 'Sin escribir', prop: 'actions, shortcuts', options: [['Los dos', {}], ['Solo acciones', { $only: 'actions' }], ['Solo accesos', { $only: 'shortcuts' }]] },
		{ name: 'Textos', prop: 'label, placeholder, closeLabel, bestLabel, recentLabel, actionsLabel, shortcutsLabel, noResultsLabel', options: [['De siempre', spanish], ['Los tuyos', own]] }
	],
	toggles: [
		{ name: 'Íconos', prop: 'items.icon', props: { $icons: true }, on: true },
		{ name: 'Segunda línea', prop: 'items.detail', props: { $detail: true }, on: true },
		{ name: 'Otros nombres', prop: 'items.names', props: { $names: true }, says: () => 'Escribe «cobro» y sale Facturas' },
		{ name: 'Consejo', prop: 'noResultsHint', props: { noResultsHint: 'Prueba con otro nombre.' }, on: true, says: () => 'Escribe algo que no esté' },
		{ name: 'Ayuda de las teclas', prop: 'hints', props: { hints: ['↑↓ moverte', '↵ abrir', 'esc cerrar'] }, on: true, says: () => 'Solo se ve donde hay ratón' },
		{ name: 'Sin atajo', prop: 'shortcut', props: { shortcut: false }, says: () => 'Ctrl+K no la abre' }
	],
	make: ({ $only: only, $icons: icons, $detail: detail, $names: names, ...props }) => ({
		...props,
		items: [
			{ id: 'facturas', title: 'Facturas', ...(detail && { detail: 'Ventas' }), ...(icons && { icon: PAGE }), ...(names && { names: ['Cobros'] }), kind: 'Páginas', href: '#facturas' },
			{ id: 'clientes', title: 'Clientes', ...(detail && { detail: 'Ventas' }), ...(icons && { icon: PAGE }), kind: 'Páginas', href: '#clientes' },
			{ id: 'factura-12', title: 'Factura 12', ...(detail && { detail: 'Ana Ruiz' }), ...(icons && { icon: PAGE }), kind: 'Facturas', href: '#factura-12' }
		],
		...(only !== 'shortcuts' && { actions: [{ id: 'nueva', title: 'Nueva factura', ...(detail && { detail: 'Empieza una en blanco' }), ...(icons && { icon: ADD }) }] }),
		...(only !== 'actions' && { shortcuts: [{ id: 'ajustes', title: 'Ajustes', ...(icons && { icon: PAGE }), href: '#ajustes' }] }),
		storageKey: 'telar-manual-try-palette'
	})
};
