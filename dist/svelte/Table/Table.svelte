<script lang="ts" module>
	import type { Status } from '../shared/status';

	/** What a cell of a `status` column holds: its symbol and tone come from `status`, and `label` is its name. */
	export interface CellStatus {
		status: Status;
		label: string;
	}

	export interface Column<R = any> {
		/** The property of each row that it shows. */
		key: string;
		/** Its header. */
		label: string;
		/** A `number` goes at the right. A `status` holds `{ status, label }`. */
		type?: 'text' | 'number' | 'status';
		/** How its value is written: `$1,450`. The rows are sorted by the value, not by this text. */
		format?: (value: any, row: R) => string;
	}
</script>

<script lang="ts" generics="R extends { id: string; [key: string]: any }">
	import '../shared/hold.js';
	import Badge from '../Badge/Badge.svelte';
	import { warnOnce } from '../shared/deprecated';

	interface Props {
		/** The first one is the name of each row. */
		columns: Column<R>[];
		/** The data of the product, each one with its `id`. */
		rows: R[];
		/** `rows` for what is on its own, as products or people. `group` for records of one same thing, as the sales of a day. */
		kind?: 'rows' | 'group';
		/** Over the table, which it also names for a screen reader. */
		title?: string;
		/** What a screen reader calls it when it has no `title`. */
		label?: string;
		/** How many there are: «5 en total». Only in `rows`. */
		count?: string;
		/** The sum, as the last row, under the last column of numbers. Only in `group`. */
		total?: { label: string; value: string };
	}

	let { columns, rows, kind = 'rows', title, label, count, total }: Props = $props();

	const uid = $props.id();
	const group = $derived(kind === 'group');
	/** Where the total goes. */
	const sum = $derived(columns.findLastIndex((column) => column.type === 'number'));
	const TRACKS = { text: 'minmax(0,1fr)', number: 'minmax(104px,max-content)', status: 'minmax(0,1fr)' };
	const tracks = $derived(columns.map(({ type = 'text' }, at) => (at ? TRACKS[type] : 'minmax(0,1.5fr)')).join(' '));

	const valueOf = (row: R, column: Column<R>): any => row[column.key];
	function written(row: R, column: Column<R>): string {
		const value = valueOf(row, column);
		if (column.format) return column.format(value, row);
		return value === undefined || value === null ? '' : String(value);
	}

	$effect(() => {
		if (!title && !label) warnOnce('Table', 'it needs `title`, or `label` when its title is not seen: without one of them a screen reader does not say what the table is.');
	});
</script>

<!-- Its parts say their role because its boxes are laid out by the stylesheet, and a browser would no longer say they are a table -->
<!-- svelte-ignore a11y_no_redundant_roles -->
<div class={['t-table', group && 't-table--group']} style:--t-table-cols={tracks}>
	{#if title || (count && !group)}
		<div class="t-table-head">
			{#if title}<h3 class="t-table-title" id="{uid}-title">{title}</h3>{/if}
			{#if count && !group}<span class="t-table-count">{count}</span>{/if}
		</div>
	{/if}
	<div class="t-table-box">
		<table role="table" aria-labelledby={title ? `${uid}-title` : undefined} aria-label={title ? undefined : label}>
			<thead role="rowgroup">
				<tr role="row">
					{#each columns as column (column.key)}<th role="columnheader" scope="col" class:t-table-num={column.type === 'number'}>{column.label}</th>{/each}
				</tr>
			</thead>
			<tbody role="rowgroup">
				{#each rows as row (row.id)}
					<tr role="row">
						{#each columns as column, at (column.key)}
							{#if column.type === 'status'}
								{@const state = valueOf(row, column) as CellStatus | undefined}
								<td role="cell" class="t-table-state">{#if state}<Badge status={state.status} label={state.label} plain />{/if}</td>
							{:else}
								<td role="cell" class={[!at && 't-table-name', column.type === 'number' && 't-table-num']}>{written(row, column)}</td>
							{/if}
						{/each}
					</tr>
				{/each}
			</tbody>
			{#if total && group}
				<tfoot role="rowgroup">
					<tr role="row">
						{#each columns as column, at (column.key)}<td role="cell" class={[!at && 't-table-name', column.type === 'number' && 't-table-num']}>{at === 0 ? total.label : at === sum ? total.value : ''}</td>{/each}
					</tr>
				</tfoot>
			{/if}
		</table>
	</div>
</div>
