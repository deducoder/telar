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

<div role="presentation" class="t-card" style="max-width:358px;margin-inline:auto" onclick={go}>
	<h4>Comentarios</h4>
	<div class="t-line"><span>Comentario {(page - 1) * 2 + 1}<small>Del equipo</small></span></div>
	<div class="t-line"><span>Comentario {(page - 1) * 2 + 2}<small>Del equipo</small></span></div>
	<Pagination
		{page}
		pages={12}
		href={(page) => `?pagina=${page}`}
		label="Páginas de comentarios"
		previousLabel="Anterior"
		nextLabel="Siguiente"
		pageLabel={(page) => `Página ${page}`}
		countLabel={(page, pages) => `Página ${page} de ${pages}`}
	/>
</div>
