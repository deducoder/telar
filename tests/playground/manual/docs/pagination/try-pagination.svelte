<script lang="ts">
	import Pagination from '../../../../../components/Pagination/Pagination.svelte';

	// A product reads the page from its address. Here the link is taken before it leaves, so the example stays in its place
	let { page = 4, ...props }: { page?: number; [prop: string]: any } = $props();

	function go(event: MouseEvent) {
		const link = (event.target as Element).closest('a[href]');
		if (!link) return;
		event.preventDefault();
		page = Number(link.getAttribute('href')!.split('=')[1]);
	}
</script>

<div role="presentation" style="padding:36px 6px" onclick={go}>
	<Pagination {page} {...props} />
</div>
