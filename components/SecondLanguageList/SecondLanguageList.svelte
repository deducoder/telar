<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** The rows of the main list: their order, how many there are and their name. */
		source: { id: string; name: string }[];
		/** What is written for each row, by its id: it stays with its row when the row moves. A row that leaves the main list is
		 * no longer drawn, and its text stays here for the product to keep or drop. */
		values: Record<string, string>;
		/** The label of every field, e.g. «Nombre en inglés». */
		label: string;
		/** The help under the list. */
		help?: string;
	}

	let { source, values = $bindable(), label, help }: Props = $props();

	function write(id: string, text: string) {
		values = { ...values, [id]: text };
	}
</script>

<div class="t-rep">
	{#each source as row (row.id)}
		<div class="t-rep-row">
			<input class="t-input" aria-label={label} placeholder={row.name} value={values[row.id] ?? ''} oninput={(event) => write(row.id, event.currentTarget.value)} />
		</div>
	{/each}
</div>
{#if help}<span class="t-help">{help}</span>{/if}
