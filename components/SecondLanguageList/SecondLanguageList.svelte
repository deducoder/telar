<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** The rows of the main list: their order, how many there are and their name. */
		source: { id: string; name: string }[];
		/** The label of every field, e.g. «Nombre en inglés». */
		label: string;
		/** The help under the list. */
		help?: string;
	}

	let { source, label, help }: Props = $props();
</script>

<div class="t-rep">
	{#each source as row (row.id)}
		<div class="t-rep-row">
			<input class="t-input" aria-label={label} placeholder={row.name} />
		</div>
	{/each}
</div>
{#if help}<span class="t-help">{help}</span>{/if}
