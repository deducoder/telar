<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Pagination from '../../../../../components/Pagination/Pagination.svelte';

	let search = $state('');
	let page = $state(1);
	const found = $derived(Array.from({ length: 30 }, (_, i) => `Registro ${i + 1}`).filter((name) => name.toLowerCase().includes(search.trim().toLowerCase())));
	const pages = $derived(Math.ceil(found.length / 3));
	const shown = $derived(found.slice((page - 1) * 3, page * 3));

	// A new search starts again at its first page
	$effect(() => {
		void search;
		page = 1;
	});

	function go(event: MouseEvent) {
		const link = (event.target as Element).closest('a[href]');
		if (!link) return;
		event.preventDefault();
		page = Number(link.getAttribute('href')!.split('=')[1]);
	}
</script>

<div role="presentation" style="display:flex;flex-direction:column;gap:16px" onclick={go}>
	<Field label="Buscar un registro" type="search" bind:value={search} />
	<List label="Registros encontrados">
		{#each shown as name (name)}
			<ListItem label={name} />
		{/each}
	</List>
	<Pagination
		{page}
		{pages}
		href={(page) => `?pagina=${page}`}
		label="Páginas de registros encontrados"
		previousLabel="Anterior"
		nextLabel="Siguiente"
		pageLabel={(page) => `Página ${page}`}
		countLabel={(page, pages) => `Página ${page} de ${pages}`}
	/>
</div>
