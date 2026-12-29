<script lang="ts">
	import Slider from '../../../../../components/Slider/Slider.svelte';

	let { value, start, end, range = false, ...props }: { value?: number; start?: number; end?: number; range?: boolean; [prop: string]: any } = $props();
</script>

{#if range}
	<Slider range label="Distancia" startLabel="Desde" endLabel="Hasta" {...props} bind:start bind:end />
{:else}
	<Slider label="Distancia" {...props} bind:value />
{/if}
