<script lang="ts">
	import Pagination from '../../../components/Pagination/Pagination.svelte';

	// `width` is the one of the place the pages are in, not the one of the window. A tap on a link opens its page without loading
	// another one, as a product with a router does; with no script the link goes to its address
	let { theme = 'light', width = '720', page = '4', pages = '12' }: { theme?: string; width?: string; page?: string; pages?: string } = $props();

	// svelte-ignore state_referenced_locally
	let open = $state(Number(page));

	function go(event: MouseEvent) {
		const link = (event.target as Element).closest('a[href]');
		if (!link) return;
		event.preventDefault();
		open = Number(link.getAttribute('href')!.split('=')[1]);
	}
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (the keys of a link reach it as a click) -->
	<div id="place" style="width:{width}px" onclick={go}>
		<Pagination page={open} pages={Number(pages)} href={(page) => `/clientes?pagina=${page}`} label="Páginas" previousLabel="Anterior" nextLabel="Siguiente" pageLabel={(page) => `Página ${page}`} countLabel={(page, pages) => `Página ${page} de ${pages}`} />
	</div>
</div>
