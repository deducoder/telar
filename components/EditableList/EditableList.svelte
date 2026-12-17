<script lang="ts">
	import '../shared/hold.js';
	import { tick } from 'svelte';
	import Grip from '../Grip/Grip.svelte';
	import AddButton from '../AddButton/AddButton.svelte';
	import { keepInside } from '../shared/drag-bounds';

	interface Row {
		id: string;
		name: string;
		/** Only on a list that has an amount field. */
		amount?: string;
		/** An error of the product on one of the fields of the row. */
		error?: { field: 'name' | 'amount'; text: string };
	}

	interface Props {
		rows: Row[];
		/** Labels of the name field, of the handle and of the remove and add buttons. */
		nameLabel: string;
		/** The label of the amount field. Without it the list has no amount and the name grows to the remove button. */
		amountLabel?: string;
		moveLabel: string;
		removeLabel: string;
		addLabel: string;
		/** What a screen reader hears of the add button when `addLabel` leaves out what is added: «Agregar tamaño». */
		addName?: string;
		/** The text before the amount, e.g. "+$". */
		prefix?: string;
		/** The help under the list; the product says the max in it. */
		help: string;
		/** The sentence read after a move, e.g. "Option one, position 3 of 8". */
		announce: (row: Row, position: number, total: number) => string;
		/** The most rows there can be; the add button is disabled when they are reached. */
		max?: number;
		onadd?: (row: Row) => void;
		/** A row left: the product shows its Toast with Undo and puts the row back at `index` if asked. */
		onremove?: (row: Row, index: number) => void;
		onreorder?: (rows: Row[]) => void;
		/** A field of the row was left, the moment to validate it. */
		onvalidate?: (row: Row) => void;
		/** The names the fields of each row are sent with in their form, also without JavaScript: once per row, in the order of the rows. */
		names?: { name: string; amount?: string };
		/** Column headers above the rows, with `nameLabel` and `amountLabel`: each starts where its field starts, and the amount one ends
		 * where its field ends. */
		headers?: boolean;
		/** The line under a row with an error, from its position (1 is the first) and the text of its error: it says which row and why,
		 * like «Fila 2: el monto no es un número». Without it the line is the text alone. */
		errorLine?: (position: number, text: string) => string;
	}

	let { rows = $bindable(), nameLabel, amountLabel, moveLabel, removeLabel, addLabel, addName, prefix = '', help, announce, max = Infinity, onadd, onremove, onreorder, onvalidate, names, headers = false, errorLine }: Props = $props();

	const uid = $props.id();
	const TRASH =
		'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';
	const ERROR =
		'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';

	let next = 0;
	let spoken = $state('');
	let list: HTMLElement | undefined;
	/** Takes the listeners of a drag off the window. */
	let stopDrag: (() => void) | undefined;
	/** The row of a keyboard lift and where it was. */
	let lifted: { id: string; from: number } | null = null;
	let dragId = $state<string | null>(null);
	let dy = $state(0);
	/** How far the error of the dragged row ends below it, so its frame wraps the error too. */
	let below = $state(0);

	/** A row with nothing written yet, the same as the add button puts. */
	function blank(): Row {
		return { id: `${uid}-${next++}`, name: '', ...(amountLabel === undefined ? {} : { amount: '0' }) };
	}

	// A list without rows is never its headers or its add button alone: it shows one blank row ready to write, also on the server
	if (rows.length === 0) rows = [blank()];

	const several = $derived(rows.length > 1);
	const full = $derived(rows.length >= max);

	function indexOf(id: string) {
		return rows.findIndex((row) => row.id === id);
	}

	function say(row: Row, position: number) {
		spoken = announce(row, position, rows.length);
	}

	function move(id: string, to: number) {
		const from = indexOf(id);
		if (from === to || to < 0 || to >= rows.length) return;
		const copy = [...rows];
		const [row] = copy.splice(from, 1);
		copy.splice(to, 0, row);
		rows = copy;
	}

	function refocus(id: string) {
		queueMicrotask(() => list?.querySelectorAll<HTMLElement>('.t-rep-row .t-grip')[indexOf(id)]?.focus());
	}

	function step(id: string, by: -1 | 1) {
		const to = indexOf(id) + by;
		if (to < 0 || to >= rows.length) return;
		move(id, to);
		say(rows[to], to + 1);
		refocus(id);
	}

	function drop(id: string) {
		lifted = null;
		onreorder?.(rows);
		const at = indexOf(id);
		if (at >= 0) say(rows[at], at + 1);
	}

	function cancel(id: string) {
		const from = lifted?.from ?? indexOf(id);
		lifted = null;
		move(id, from);
		say(rows[from], from + 1);
		onreorder?.(rows);
		refocus(id);
	}

	function down(e: PointerEvent, id: string) {
		e.preventDefault();
		const from = indexOf(id);
		const origin = from;
		const el = (e.currentTarget as HTMLElement).closest<HTMLElement>('.t-rep-row')!;
		const grab = e.clientY - el.getBoundingClientRect().top;
		dragId = id;
		dy = 0;
		const box = list!;
		const add = box.lastElementChild as HTMLElement;
		const gap = parseFloat(getComputedStyle(box).rowGap) || 0;
		const error = document.getElementById(`${uid}-${id}-error`);
		below = error ? error.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom : 0;
		/** Where the row and its error go to follow the finger at `y` without leaving the list. */
		const follow = (y: number) => {
			const at = el.getBoundingClientRect();
			const natural = at.top - dy;
			const height = (error ? error.getBoundingClientRect().bottom : at.bottom) - at.top;
			return keepInside(y - grab - natural, natural, height, box.getBoundingClientRect().top, add.getBoundingClientRect().top - gap);
		};
		const track = (m: PointerEvent) => {
			const others = [...(list?.querySelectorAll<HTMLElement>('.t-rep-row') ?? [])].filter((r) => r !== el);
			const target = others.filter((r) => {
				const b = r.getBoundingClientRect();
				return b.top + b.height / 2 < m.clientY;
			}).length;
			dy = follow(m.clientY);
			if (target !== indexOf(id)) {
				move(id, target);
				tick().then(() => {
					dy = follow(m.clientY);
				});
			}
		};
		stopDrag = () => {
			window.removeEventListener('pointermove', track);
			window.removeEventListener('pointerup', up);
			window.removeEventListener('pointercancel', up);
			stopDrag = undefined;
		};
		const up = () => {
			stopDrag?.();
			dragId = null;
			dy = 0;
			if (indexOf(id) !== origin) {
				onreorder?.(rows);
				say(rows[indexOf(id)], indexOf(id) + 1);
			}
		};
		window.addEventListener('pointermove', track);
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
	}

	$effect(() => () => stopDrag?.());

	async function addRow() {
		if (full) return;
		const row = blank();
		rows = [...rows, row];
		onadd?.(row);
		await tick();
		list?.querySelectorAll<HTMLInputElement>('.t-rep-row')[rows.length - 1]?.querySelector<HTMLInputElement>('input')?.focus();
	}

	function remove(id: string) {
		const index = indexOf(id);
		const [row] = rows.splice(index, 1);
		rows = rows.length ? rows : [blank()];
		onremove?.(row, index);
	}
</script>

<span class="t-vh" aria-live="polite">{spoken}</span>
{#if headers}
	<!-- The fields carry their own labels: the headers are only seen -->
	<div class="t-rep-head" class:has-grip={several} aria-hidden="true">
		<span class="name">{nameLabel}</span>
		{#if amountLabel !== undefined}<span class="amount">{amountLabel}</span>{/if}
	</div>
{/if}
<div class="t-rep" bind:this={list}>
	{#each rows as row, position (row.id)}
		<div
			class="t-rep-row"
			style:transform={dragId === row.id ? `translateY(${dy}px)` : undefined}
			class:is-lifted={dragId === row.id}
			style:--rep-below={dragId === row.id ? `${below}px` : undefined}
		>
			{#if several}
				<Grip
					label={moveLabel}
					style="touch-action:none"
					onpointerdown={(e) => down(e, row.id)}
					onlift={() => (lifted = { id: row.id, from: indexOf(row.id) })}
					onmove={(by) => step(row.id, by)}
					ondrop={() => drop(row.id)}
					oncancel={() => cancel(row.id)}
				/>
			{/if}
			<input
				class="t-input"
				class:is-error={row.error?.field === 'name'}
				name={names?.name}
				aria-label={nameLabel}
				placeholder={nameLabel}
				aria-invalid={row.error?.field === 'name' ? 'true' : undefined}
				aria-describedby={row.error?.field === 'name' ? `${uid}-${row.id}-error` : undefined}
				bind:value={row.name}
				onblur={() => onvalidate?.(row)}
			/>
			{#if amountLabel !== undefined}
			<span class="t-affix">
				<span class="pre">{prefix}</span>
				<input
					class="t-input"
					class:is-error={row.error?.field === 'amount'}
					inputmode="decimal"
					name={names?.amount}
					aria-label={amountLabel}
					aria-invalid={row.error?.field === 'amount' ? 'true' : undefined}
					aria-describedby={row.error?.field === 'amount' ? `${uid}-${row.id}-error` : undefined}
					bind:value={row.amount}
					onblur={() => onvalidate?.(row)}
				/>
			</span>
			{/if}
			<button type="button" class="t-iconbtn t-iconbtn--plain t-iconbtn--danger" aria-label={removeLabel} onclick={() => remove(row.id)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={TRASH} /></svg>
			</button>
		</div>
		{#if row.error}
			<span class="t-help t-help--error" class:is-lifted={dragId === row.id} id="{uid}-{row.id}-error" style:transform={dragId === row.id ? `translateY(${dy}px)` : undefined}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ERROR} /></svg>{errorLine ? errorLine(position + 1, row.error.text) : row.error.text}
			</span>
		{/if}
	{/each}
	<AddButton label={addLabel} name={addName} disabled={full} onclick={addRow} />
</div>
<span class="t-help">{help}</span>
