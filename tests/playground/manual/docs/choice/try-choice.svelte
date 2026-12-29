<script lang="ts">
	import Choice from '../../../../../components/Choice/Choice.svelte';

	let { choice = null, choices = [], words = false, ...props }: { choice?: string | null; choices?: string[]; words?: boolean; [prop: string]: any } = $props();
</script>

{#if props.multiple}
	{#if words}
		<Choice {...props} summary={(chosen) => chosen.map((one) => one.label).join(' y ')} count={(chosen, total) => 'Elegiste ' + chosen + ' de ' + total} bind:value={choices} />
	{:else}
		<Choice {...props} bind:value={choices} />
	{/if}
{:else}
	<Choice {...props} bind:value={choice} />
{/if}
