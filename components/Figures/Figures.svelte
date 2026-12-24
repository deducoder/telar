<script lang="ts">
	import '../shared/hold.js';

	interface Figure {
		/** What the figure counts. */
		label: string;
		/** The figure as it is read, already written by the product: Telar gives it no format. */
		value: string;
		/** How it changed, in words («12 más que ayer»), never only an arrow or a sign. */
		change?: string;
	}

	interface Props {
		/** The figures, up to four: with more, none stands out and a list reads better. They take their place by the width of theirs. */
		items: Figure[];
		/** What the figures are of, for a screen reader, where no title says it. */
		label?: string;
	}

	let { items, label }: Props = $props();
</script>

{#snippet list()}
	<dl class="t-figs">
		{#each items as figure}<div><dt>{figure.label}</dt><dd>{figure.value}</dd>{#if figure.change}<dd class="t-figs-change">{figure.change}</dd>{/if}</div>{/each}
	</dl>
{/snippet}

{#if label}<div role="group" aria-label={label}>{@render list()}</div>{:else}{@render list()}{/if}
