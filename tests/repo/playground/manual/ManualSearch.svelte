<script lang="ts">
	import CommandPalette from '../../../../components/CommandPalette.svelte';
	import { pages } from './pages';
	import { pieceFacts, sectionFacts } from './pieces';
	import { address } from './routes';
	import { indexOf } from './search';

	/** The search of the manual: the command palette a product gets, with the pages, the pieces and the sections of the manual. */
	let { open = $bindable(), view }: { open: boolean; view?: 'light' | 'dark' } = $props();

	const ICONS = {
		page: 'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520Z',
		piece: 'M120-520v-320h320v320H120Zm0 400v-320h320v320H120Zm400-400v-320h320v320H520Zm0 400v-320h320v320H520ZM200-600h160v-160H200v160Zm400 0h160v-160H600v160Zm0 400h160v-160H600v160Zm-400 0h160v-160H200v160Z',
		section: 'M240-160v-200H120v-80h120v-80H120v-80h120v-200h80v200h240v-200h80v200h120v80H640v80h120v80H640v200h-80v-200H320v200h-80Zm80-280h240v-80H320v80Z'
	};
	const KINDS = { page: 'Páginas', piece: 'Piezas', section: 'Secciones' };
	const entries = indexOf(pages, pieceFacts, sectionFacts);
	const items = $derived(
		entries.map((one) => ({ id: `${one.kind}:${one.path}:${one.section ?? one.title}`, title: one.title, detail: one.detail, names: one.names, kind: KINDS[one.kind], icon: ICONS[one.kind], href: `${address(one.path, view)}${one.section ? `#${one.section}` : ''}` }))
	);
</script>

<CommandPalette
	bind:open
	{items}
	label="Buscar"
	placeholder="Buscar o ejecutar"
	closeLabel="Cerrar"
	bestLabel="Mejor resultado"
	recentLabel="Recientes"
	actionsLabel="Acciones"
	shortcutsLabel="Ir a"
	noResultsLabel={(text) => `Sin resultados para «${text}»`}
	noResultsHint="Prueba con otro nombre."
	hints={['↑↓ moverte', '↵ abrir', 'esc cerrar']}
	storageKey="telar-manual-recent"
/>
