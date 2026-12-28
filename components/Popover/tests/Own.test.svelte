<script lang="ts">
	import Popover from '../Popover.svelte';

	// A popover of a product, open or not from the start, with a button of text or of an icon
	let { open = false, zones = false, icon = false }: { open?: boolean; zones?: boolean; icon?: boolean } = $props();
</script>

{#snippet header()}<h3>Filtros</h3>{/snippet}
{#snippet footer()}<button type="button">Listo</button>{/snippet}
<Popover label="Filtros" triggerClass="t-btn" {open} header={zones ? header : undefined} footer={zones ? footer : undefined}>
	{#snippet trigger()}{#if icon}<svg aria-hidden="true"><path d="M0 0" /></svg>{:else}Filtros{/if}{/snippet}
	<p>Contenido</p>
</Popover>
