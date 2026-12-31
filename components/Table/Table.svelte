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

	/** By the `key` of which column, and whether from the last one to the first. */
	export interface Sort {
		by: string;
		down?: boolean;
	}

	/** What it says by itself. */
	export interface Texts {
		/** The button that sorts, on a phone. */
		sort: string;
	}

	const TEXTS: Texts = { sort: 'Ordenar' };
</script>

<script lang="ts" generics="R extends { id: string; [key: string]: any }">
	import '../shared/hold.js';
	import Badge from '../Badge/Badge.svelte';
	import Menu from '../Menu/Menu.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { ordered } from './order';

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
		/** Where the detail of a row is: the whole row is touched, and has an arrow at its end. A row without it opens nothing. */
		href?: (row: R) => string | undefined;
		/** When a row is touched, instead of following its link. Without `href`, each row is a button. */
		onopen?: (row: R) => void;
		/** The `id` of the row that is open now, as beside a `SidePanel`. */
		current?: string;
		/** How it is sorted. Without it, the rows are in the order of the product until a header is touched. */
		sort?: Sort;
		/** Its own texts, each one apart. */
		texts?: Partial<Texts>;
	}

	const ARROW = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const DOWN = 'M440-800v487L216-537l-56 57 320 320 320-320-56-57-224 224v-487h-80Z';
	const SORT = 'M320-440v-287L217-624l-57-56 200-200 200 200-57 56-103-103v287h-80ZM600-80 400-280l57-56 103 103v-287h80v287l103-103 57 56L600-80Z';
	const UP = 'M440-160v-487L216-423l-56-57 320-320 320 320-56 57-224-224v487h-80Z';

	let { columns, rows, kind = 'rows', title, label, count, total, href, onopen, current, sort = $bindable(), texts }: Props = $props();

	const uid = $props.id();
	const say = $derived({ ...TEXTS, ...texts });
	const group = $derived(kind === 'group');
	/** Where the total goes. */
	const sum = $derived(columns.findLastIndex((column) => column.type === 'number'));
	const opens = $derived(!!(href || onopen));
	// The state of a row that opens is only its symbol, as in a list: its name is in the detail
	const TRACKS = $derived({ text: 'minmax(0,1fr)', number: 'minmax(104px,max-content)', status: opens ? 'max-content' : 'minmax(0,1fr)' });
	const tracks = $derived(columns.map(({ type = 'text' }, at) => (at ? TRACKS[type] : 'minmax(0,1.5fr)')).join(' '));

	const valueOf = (row: R, column: Column<R>): any => row[column.key];
	const orders = $derived(columns.map((column) => ({ value: column.key, label: column.label, checked: column.key === sort?.by, mark: sort?.down ? DOWN : UP })));
	const by = $derived(columns.find((column) => column.key === sort?.by));
	const sorted = $derived(by ? ordered(rows, (row) => (by.type === 'status' ? valueOf(row, by)?.label : valueOf(row, by)), sort?.down) : rows);
	function turn(key: string) {
		sort = { by: key, down: sort?.by === key && !sort.down };
	}
	/** What a phone says under the name: the rest of the texts, and the state when its symbol is not in view. */
	const under = (row: R) =>
		columns
			.map((column, at) => (!at || at === sum ? '' : column.type !== 'status' ? written(row, column) : opens ? '' : (valueOf(row, column)?.label ?? '')))
			.filter(Boolean)
			.join(' · ');
	function written(row: R, column: Column<R>): string {
		const value = valueOf(row, column);
		if (column.format) return column.format(value, row);
		return value === undefined || value === null ? '' : String(value);
	}

	/** A link that is opened in another tab, or saved, is the business of the browser. */
	function open(event: MouseEvent, row: R) {
		if (!onopen || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		onopen(row);
	}

	$effect(() => {
		if (!title && !label) warnOnce('Table', 'it needs `title`, or `label` when its title is not seen: without one of them a screen reader does not say what the table is.');
	});
</script>

{#snippet name(text: string)}{text}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg>{/snippet}
<!-- Seen on a phone, where the cells it is made of are only heard -->
{#snippet more(row: R)}{@const text = under(row)}{#if text}<small aria-hidden="true">{text}</small>{/if}{/snippet}

<!-- Its parts say their role because its boxes are laid out by the stylesheet, and a browser would no longer say they are a table -->
<!-- svelte-ignore a11y_no_redundant_roles -->
<div class={['t-table', group && 't-table--group', opens && 't-table--opens']} style:--t-table-cols={tracks}>
	<div class={['t-table-head', !title && (!count || group) && 't-table-head--bare']}>
		<div class="t-table-id">
			{#if title}<h3 class="t-table-title" id="{uid}-title">{title}</h3>{/if}
			{#if count && !group}<span class="t-table-count">{count}</span>{/if}
		</div>
		<div class="t-table-acts">
			<Menu label={say.sort} triggerClass="t-iconbtn t-iconbtn--plain" items={orders} onselect={turn}>
				{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SORT} /></svg>{/snippet}
			</Menu>
		</div>
	</div>
	<div class="t-table-box">
		<table role="table" aria-labelledby={title ? `${uid}-title` : undefined} aria-label={title ? undefined : label}>
			<thead role="rowgroup">
				<tr role="row">
					{#each columns as column (column.key)}<th role="columnheader" scope="col" aria-sort={column !== by ? undefined : sort?.down ? 'descending' : 'ascending'} class={[column.type === 'number' && 't-table-num', column.type === 'status' && 't-table-state']}><button type="button" class="t-table-sort" onclick={() => turn(column.key)}>{column.label}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={UP} /></svg></button><span class="t-table-said">{column.label}</span></th>{/each}
				</tr>
			</thead>
			<tbody role="rowgroup">
				{#each sorted as row (row.id)}
					{@const to = href?.(row)}
					{@const touched = to !== undefined || (!!onopen && !href)}
					{@const here = row.id === current ? 'true' : undefined}
					<tr role="row" class={[touched && 't-table-row', here && 'is-current']}>
						{#each columns as column, at (column.key)}
							{#if !at && touched}
								<td role="cell" class="t-table-name">
									{#if to !== undefined}<a class="t-table-open" href={to} aria-current={here} onclick={(event) => open(event, row)}>{@render name(written(row, column))}</a>
									{:else}<button type="button" class="t-table-open" aria-current={here} onclick={() => onopen?.(row)}>{@render name(written(row, column))}</button>{/if}
									{@render more(row)}
								</td>
							{:else if column.type === 'status'}
								{@const state = valueOf(row, column) as CellStatus | undefined}
								<td role="cell" class="t-table-state">{#if state}<Badge status={state.status} label={state.label} plain={!opens} compact={opens} />{/if}</td>
							{:else}
								<td role="cell" class={[!at && 't-table-name', column.type === 'number' && 't-table-num', at === sum && 't-table-key']}>{written(row, column)}{#if !at}{@render more(row)}{/if}</td>
							{/if}
						{/each}
					</tr>
				{/each}
			</tbody>
			{#if total && group}
				<tfoot role="rowgroup">
					<tr role="row">
						{#each columns as column, at (column.key)}<td role="cell" class={[!at && 't-table-name', column.type === 'number' && 't-table-num', at === sum && 't-table-key', column.type === 'status' && 't-table-state']}>{at === 0 ? total.label : at === sum ? total.value : ''}</td>{/each}
					</tr>
				</tfoot>
			{/if}
		</table>
	</div>
</div>
