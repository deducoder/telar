<script lang="ts">
	import Pagination from '../../../../../components/Pagination/Pagination.svelte';

	// A product reads the page from its address. Here the link is taken before it leaves, so the example stays in its place
	let page = $state(4);

	function go(event: MouseEvent) {
		const link = (event.target as Element).closest('a[href]');
		if (!link) return;
		event.preventDefault();
		page = Number(link.getAttribute('href')!.split('=')[1]);
	}
</script>

<div role="presentation" style="padding:32px 16px" onclick={go}>
	<Pagination
		{page}
		pages={12}
		href={(page) => `?pagina=${page}`}
		label="Páginas de registros"
		previousLabel="Anterior"
		nextLabel="Siguiente"
		pageLabel={(page) => `Página ${page}`}
		countLabel={(page, pages) => `Página ${page} de ${pages}`}
	/>
</div>
