<script lang="ts">
	import '../shared/hold.js';
	import Grip from '../Grip/Grip.svelte';
	import { keepInside } from '../shared/drag-bounds';

	interface Item {
		id: string;
		label: string;
		detail?: string;
	}

	interface Props {
		items: Item[];
		/** Label of the handle, e.g. "Move". */
		moveLabel: string;
		/** The drag help, shown under the list when it has two or more items. */
		help: string;
		/** The sentence read after a move, e.g. "Item one, position 3 of 8". */
		announce: (item: Item, position: number, total: number) => string;
		/** The container that scrolls the list; the window when it is not given. */
		scroller?: HTMLElement;
		onreorder?: (items: Item[]) => void;
	}

	let { items = $bindable(), moveLabel, help, announce, scroller, onreorder }: Props = $props();

	const EDGE = 48;
	const STEP = 8;

	let dragId = $state<string | null>(null);
	let dy = $state(0);
	let target = $state(0);
	let spoken = $state('');
	let list: HTMLElement | undefined;
	let scrolling: ReturnType<typeof setInterval> | undefined;
	/** Takes the listeners of a drag off the window. */
	let stopDrag: (() => void) | undefined;

	const several = $derived(items.length > 1);
	const others = $derived(items.filter((i) => i.id !== dragId));

	function commit(next: Item[], moved: Item) {
		items = next;
		onreorder?.(next);
		spoken = announce(moved, next.indexOf(moved) + 1, next.length);
	}

	/** The row a keyboard lift started with, and where it was. */
	let lifted = $state<{ id: string; from: number } | null>(null);

	function step(i: number, by: -1 | 1) {
		const to = i + by;
		if (to < 0 || to >= items.length) return;
		const moved = items[i];
		const next = [...items];
		next.splice(i, 1);
		next.splice(to, 0, moved);
		commit(next, moved);
		refocus(to);
	}

	function cancel(item: Item) {
		const from = lifted?.from ?? items.findIndex((i) => i.id === item.id);
		lifted = null;
		if (items.findIndex((i) => i.id === item.id) === from) return;
		const next = items.filter((i) => i.id !== item.id);
		next.splice(from, 0, item);
		commit(next, item);
		refocus(from);
	}

	function refocus(i: number) {
		queueMicrotask(() => list?.querySelectorAll<HTMLElement>('.t-grip')[i]?.focus());
	}

	function nearEdge(y: number) {
		const rect = scroller?.getBoundingClientRect();
		const top = rect ? rect.top : 0;
		const bottom = rect ? rect.bottom : window.innerHeight;
		return y < top + EDGE ? -1 : y > bottom - EDGE ? 1 : 0;
	}

	function autoscroll(dir: number) {
		clearInterval(scrolling);
		scrolling = undefined;
		if (!dir) return;
		scrolling = setInterval(() => (scroller ?? window).scrollBy({ top: dir * STEP }), 16);
	}

	function dropIndex(y: number) {
		const rows = [...(list?.querySelectorAll<HTMLElement>('.it:not(.is-lifted)') ?? [])];
		return rows.filter((r) => {
			const b = r.getBoundingClientRect();
			return b.top + b.height / 2 < y;
		}).length;
	}

	function down(e: PointerEvent, item: Item) {
		e.preventDefault();
		const startY = e.clientY;
		const row = (e.currentTarget as HTMLElement).closest<HTMLElement>('.it')!;
		const box = list!;
		dragId = item.id;
		dy = 0;
		target = items.indexOf(item);
		const move = (m: PointerEvent) => {
			const at = row.getBoundingClientRect();
			const bounds = box.getBoundingClientRect();
			dy = keepInside(m.clientY - startY, at.top - dy, at.height, bounds.top, bounds.bottom);
			target = dropIndex(m.clientY);
			autoscroll(nearEdge(m.clientY));
		};
		stopDrag = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			window.removeEventListener('pointercancel', up);
			stopDrag = undefined;
		};
		const up = () => {
			stopDrag?.();
			autoscroll(0);
			const from = items.indexOf(item);
			const rest = items.filter((i) => i !== item);
			dragId = null;
			dy = 0;
			if (target !== from) {
				const next = [...rest];
				next.splice(target, 0, item);
				commit(next, item);
			}
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
	}

	$effect(() => () => {
		clearInterval(scrolling);
		stopDrag?.();
	});
</script>

<span class="t-vh" aria-live="polite">{spoken}</span>
<div class="t-sort" bind:this={list}>
	{#each items as item, i (item.id)}
		{#if dragId && others[target]?.id === item.id}<div class="drop"></div>{/if}
		<div
			class="it"
			class:no-grip={!several}
			class:is-lifted={dragId === item.id || lifted?.id === item.id}
			style:transform={dragId === item.id ? `translate(6px, ${dy}px)` : undefined}
		>
			{#if several}
				<Grip
					label={moveLabel}
					style="touch-action:none"
					onpointerdown={(e) => down(e, item)}
					onlift={() => (lifted = { id: item.id, from: items.indexOf(item) })}
					onmove={(by) => step(items.indexOf(item), by)}
					ondrop={() => (lifted = null)}
					oncancel={() => cancel(item)}
				/>
			{/if}
			<span>{item.label}{#if item.detail}<small>{item.detail}</small>{/if}</span>
		</div>
	{/each}
	{#if dragId && target >= others.length}<div class="drop"></div>{/if}
</div>
{#if several}<span class="t-help">{help}</span>{/if}
