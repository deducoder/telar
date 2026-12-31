<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { deprecated } from '../shared/deprecated';

	interface Column {
		key: string;
		label: string;
		/** The numbers of the column align to the right. */
		numeric?: boolean;
	}

	interface Row {
		id: string;
		href: string;
		/** The text of each cell, by the key of its column. The first column is the main one. */
		cells: Record<string, string>;
		/** A short line under the main cell, like a code. */
		note?: string;
		/** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
	}

	interface Props {
		columns: Column[];
		rows: Row[];
		/** The `grid-template-columns` of the head and of every row, one track per column and, if there is one, one for the end of the row. */
		cols: string;
		/** What the list is for a screen reader. */
		label: string;
		/** The `id` of the selected row. */
		current?: string;
		/** At the end of each row. Without it, a chevron. */
		end?: Snippet<[Row]>;
		onopen?: (id: string) => void;
	}

	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';

	let { columns, rows, cols, label, current, end, onopen }: Props = $props();

	$effect(() => deprecated({ component: 'WideRows', name: 'WideRows', replacement: 'Table', removedIn: '0.17.0' }));

	function tap(event: MouseEvent, row: Row) {
		if (!onopen) return;
		event.preventDefault();
		onopen(row.id);
	}
</script>

<div class="t-wrows" role="group" aria-label={label} style="--t-cols:{cols}">
	<div class="t-wrows-head">
		{#each columns as c (c.key)}<span class:t-num={c.numeric}>{c.label}</span>{/each}
		<span></span>
	</div>
	{#each rows as row (row.id)}
		<a class="t-wrow" href={row.href} data-hold={row.hold} aria-current={row.id === current ? 'true' : undefined} onclick={(e) => tap(e, row)}>
			{#each columns as c, i (c.key)}
				{#if i === 0}
					<span class="t-wrow-main">{row.cells[c.key]}{#if row.note}<small>{row.note}</small>{/if}</span>
				{:else}
					<span class:t-num={c.numeric}>{row.cells[c.key]}</span>
				{/if}
			{/each}
			{#if end}{@render end(row)}{:else}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>{/if}
		</a>
	{/each}
</div>
