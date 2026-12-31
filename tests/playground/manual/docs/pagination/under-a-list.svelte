<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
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

<div role="presentation" style="display:flex;flex-direction:column;gap:16px;padding:24px 16px" onclick={go}>
	<List title="Registros">
		{#each [1, 2, 3] as row (row)}
			<ListItem label={`Registro ${(page - 1) * 3 + row}`} detail="Guardado este mes" />
		{/each}
	</List>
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
