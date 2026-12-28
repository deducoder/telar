<script lang="ts">
	import Popover from '../Popover.svelte';

	// A popover of a product, open or not from the start, with a button of text or of an icon
	let { open = false, icon = false }: { open?: boolean; icon?: boolean } = $props();
</script>

<Popover label="Filtros" triggerClass="t-btn" {open}>
	{#snippet trigger()}{#if icon}<svg aria-hidden="true"><path d="M0 0" /></svg>{:else}Filtros{/if}{/snippet}
	<p>Contenido</p>
</Popover>
