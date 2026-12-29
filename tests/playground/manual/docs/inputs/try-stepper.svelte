<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Stepper from '../../../../../components/Stepper/Stepper.svelte';

	let { value = 2, removes = false, ...props }: { value?: number; removes?: boolean; [prop: string]: any } = $props();
	let there = $state(true);
</script>

{#if removes}
	{#if there}
		<Stepper decreaseLabel="Menos" increaseLabel="Más" {...props} onremove={() => (there = false)} bind:value />
	{:else}
		<Button variant="text" onclick={() => (there = true)}>Volver a ponerlo</Button>
	{/if}
{:else}
	<Stepper decreaseLabel="Menos" increaseLabel="Más" {...props} bind:value />
{/if}
