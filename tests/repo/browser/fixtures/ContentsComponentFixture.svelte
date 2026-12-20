<script lang="ts">
	import Contents from '../../../../components/Contents/Contents.svelte';

	// A list of contents in a box of 400 that scrolls, as a product puts it beside its page: two sections, each longer than the box
	// With scroll="page" there is no box: the list goes by with the page, as in a column that does not scroll on its own
	let { theme = 'light', scroll = 'box', current = '#color-1' }: { theme?: string; scroll?: string; current?: string } = $props();
	const pages = (name: string, n: number) => Array.from({ length: n }, (_, i) => ({ title: `${name} ${i + 1}`, href: `#${name.toLowerCase()}-${i + 1}` }));
	const items = [
		{ title: 'Inicio', href: '#inicio' },
		{ title: 'Fundamentos', groups: [{ label: 'Color', pages: pages('Color', 8) }, { label: 'Forma', pages: pages('Forma', 8) }] },
		{ title: 'Piezas', groups: [{ label: 'Acciones', pages: pages('Acción', 8) }, { label: 'Capas', pages: pages('Capa', 8) }] }
	];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:24px;box-sizing:border-box">
	<div id="box" style={scroll === 'page' ? 'width:272px' : 'width:272px;height:400px;overflow-y:auto'}>
		<Contents label="Documentación" {items} {current} />
	</div>
</div>
