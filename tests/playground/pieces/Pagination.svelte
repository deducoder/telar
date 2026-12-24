<script lang="ts" module>
	export const piece = {
		title: 'Pagination',
		board: 'Pagination',
		states: [
			'Middle page',
			'First page',
			'Last page',
			'Two pages',
			'Five pages',
			'Many pages',
			'In a narrow place',
			'First page in a narrow place'
		],
		checks: {
			'Middle page': ':scope > .t-pagination a[aria-label="Página 6"][aria-current="page"] ~ a[aria-label="Página 12"]',
			'First page': ':scope > .t-pagination a[aria-label="Página 1"][aria-current="page"] ~ a[aria-label="Página 12"]',
			'Last page': ':scope > .t-pagination a[aria-label="Página 12"][aria-current="page"]',
			'Two pages': ':scope > .t-pagination a[aria-label="Página 2"]:nth-last-child(3)',
			'Five pages': ':scope > .t-pagination a[aria-label="Página 3"][aria-current="page"] ~ a[aria-label="Página 5"]:nth-last-child(3)',
			'Many pages': ':scope > .t-pagination a[aria-label="Página 600"][aria-current="page"] ~ a[aria-label="Página 1200"]',
			'In a narrow place': 'div[style="width:288px"] > .t-pagination a[aria-label="Página 6"][aria-current="page"] ~ a[aria-label="Página 12"]',
			'First page in a narrow place': 'div[style="width:288px"] > .t-pagination a[aria-label="Página 1"][aria-current="page"] ~ a[aria-label="Página 12"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Pagination from '../../../components/Pagination/Pagination.svelte';

	const rest = {
		href: (page: number) => `#pagina-${page}`,
		label: 'Páginas de registros',
		previousLabel: 'Anterior',
		nextLabel: 'Siguiente',
		pageLabel: (page: number) => `Página ${page}`,
		countLabel: (page: number, pages: number) => `Página ${page} de ${pages}`
	};
</script>

<State name="Middle page"><Pagination page={6} pages={12} {...rest} /></State>
<State name="First page"><Pagination page={1} pages={12} {...rest} /></State>
<State name="Last page"><Pagination page={12} pages={12} {...rest} /></State>
<State name="Two pages"><Pagination page={1} pages={2} {...rest} /></State>
<State name="Five pages"><Pagination page={3} pages={5} {...rest} /></State>
<State name="Many pages"><Pagination page={600} pages={1200} {...rest} /></State>
<State name="In a narrow place"><div style="width:288px"><Pagination page={6} pages={12} {...rest} /></div></State>
<State name="First page in a narrow place"><div style="width:288px"><Pagination page={1} pages={12} {...rest} /></div></State>
