<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import OptionGroup from '../OptionGroup/OptionGroup.svelte';

	interface Column {
		key: string;
		title: string;
		/** How many cards the column has. */
		count: number;
	}

	interface Props {
		columns: Column[];
		/** What the segmented control is for a screen reader, when the board shows one column. */
		label: string;
		/** The key of the column shown when the board has one. */
		value?: string;
		/** The cards of a column. */
		column: Snippet<[string]>;
	}

	let { columns, label, value = $bindable(), column }: Props = $props();

	// Three columns of at least 280 with 16 between them; when they do not fit, the board shows one and the phone's segmented control.
	const MIN = 280;
	const GAP = 16;
	let width = $state(0);
	const one = $derived(width > 0 && width < columns.length * MIN + (columns.length - 1) * GAP);
	const shown = $derived(columns.some((c) => c.key === value) ? value! : columns[0]?.key);
</script>

<div bind:clientWidth={width} style="min-width:0">
	{#if one}
		<OptionGroup
			options={columns.map((c) => ({ value: c.key, label: `${c.title} · ${c.count}` }))}
			value={shown}
			{label}
			onchange={(key) => (value = key)}
		/>
		<div class="t-board t-board--one" style="margin-top:16px">
			<section class="t-board-col"><div>{@render column(shown)}</div></section>
		</div>
	{:else}
		<div class="t-board">
			{#each columns as c (c.key)}
				<section class="t-board-col">
					<h2>{c.title}<span class="t-badge">{c.count}</span></h2>
					<div>{@render column(c.key)}</div>
				</section>
			{/each}
		</div>
	{/if}
</div>
