<script lang="ts">
	import Pagination from '../../../components/Pagination/Pagination.svelte';

	// `width` is the one of the place the pages are in, not the one of the window. A tap on a link opens its page without loading
	// another one, as a product with a router does; with no script the link goes to its address
	let { theme = 'light', width = '720', page = '4', pages = '12', previous = 'Anterior', next = 'Siguiente', inside = '' }: { theme?: string; width?: string; page?: string; pages?: string; previous?: string; next?: string; inside?: string } = $props();

	// svelte-ignore state_referenced_locally
	let open = $state(Number(page));

	function go(event: MouseEvent) {
		const link = (event.target as Element).closest('a[href]');
		if (!link) return;
		event.preventDefault();
		open = Number(link.getAttribute('href')!.split('=')[1]);
	}
</script>

{#snippet piece()}
	<Pagination page={open} pages={Number(pages)} href={(page) => `/clientes?pagina=${page}`} label="Páginas" previousLabel={previous} nextLabel={next} pageLabel={(page) => `Página ${page}`} countLabel={(page, pages) => `Página ${page} de ${pages}`} />
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (the keys of a link reach it as a click) -->
	<div id="place" style="width:{width}px" onclick={go}>
		{#if inside}
			<!-- Places as wide as what they hold, each way a product may write one -->
			<div data-place="flex" style="display:flex;justify-content:space-between"><span class="t-help">120 registros</span><div>{@render piece()}</div></div>
			<div><div data-place="inline-block" style="display:inline-block">{@render piece()}</div></div>
			<div data-place="fit-content" style="width:fit-content">{@render piece()}</div>
			<div data-place="grid" style="display:grid;grid-template-columns:1fr auto"><i></i>{@render piece()}</div>
			<table data-place="table"><tbody><tr><td>{@render piece()}</td></tr></tbody></table>
			<div data-place="centered" style="display:grid;place-items:center"><div>{@render piece()}</div></div>
		{:else}
			{@render piece()}
		{/if}
	</div>
</div>
