<script lang="ts">
	import Breadcrumbs from '../../../../../components/Breadcrumbs/Breadcrumbs.svelte';

	let { title = 'payments', ...props }: { title?: string; [prop: string]: any } = $props();
</script>

<div style="display:flex;flex-direction:column;gap:4px">
	<Breadcrumbs {...props} />
	<h3 style="margin:0;font:400 28px/36px var(--font-title)">{#if title === 'mural'}Mural del mercado{:else}Pagos{/if}</h3>
</div>
