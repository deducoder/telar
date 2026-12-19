<script lang="ts">
	import '../shared/hold.js';
	import Grip from '../Grip/Grip.svelte';
	import { tick } from 'svelte';
	import { keepInside } from '../shared/drag-bounds';
	import { milliseconds, token } from '../shared/motion';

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
	// With less motion the rows change places without sliding, and a row let go is just in its place. Read when it moves: where
	// there is no matchMedia (a server, jsdom) nothing slides either.
	const calm = () => typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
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

	/** While a row is dragged: where it started, the room it takes (its height and the gap after it), and the middle of each other row
	 * from the top of the list, before anything moved. */
	let from = $state(0);
	let pitch = $state(0);
	let centers: number[] = [];

	/** How far a row that is not dragged moves to make room for the one that is, where it will drop (12 Motion, Arrastre). */
	function room(j: number) {
		if (!dragId || j === from) return 0;
		const k = j < from ? j : j - 1;
		if (j > from && k < target) return -pitch;
		if (j < from && k >= target) return pitch;
		return 0;
	}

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
		slide(() => commit(next, moved));
		refocus(to);
	}

	/** Changes the order with `change` and slides each row that changed place from where it was, in --motion-base with --ease-out,
	 * as what makes room for a row that is dragged does (12 Motion, Arrastre): with the keyboard no hand moves them, so nothing bounces. */
	function slide(change: () => void) {
		const rows = [...(list?.querySelectorAll<HTMLElement>('.it') ?? [])];
		const was = new Map(rows.map((row) => [row, row.getBoundingClientRect().top]));
		change();
		if (calm()) return;
		void tick().then(() => {
			for (const [row, top] of was) {
				const by = top - row.getBoundingClientRect().top;
				if (!by || !row.isConnected) continue;
				row.animate([{ translate: `0 ${by}px` }, { translate: 'none' }], { duration: milliseconds(token(row, '--motion-base')), easing: token(row, '--ease-out') });
			}
		});
	}

	function cancel(item: Item) {
		const from = lifted?.from ?? items.findIndex((i) => i.id === item.id);
		lifted = null;
		if (items.findIndex((i) => i.id === item.id) === from) return;
		const next = items.filter((i) => i.id !== item.id);
		next.splice(from, 0, item);
		slide(() => commit(next, item));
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

	function down(e: PointerEvent, item: Item) {
		e.preventDefault();
		const startY = e.clientY;
		const row = (e.currentTarget as HTMLElement).closest<HTMLElement>('.it')!;
		const box = list!;
		// Measured once, before anything moves, from the top of the list: where it drops is how many of the others have their middle
		// above the finger, so the rows that slide to make room never change it while they move, and a list that scrolls under the
		// finger keeps it right.
		const boxes = [...box.querySelectorAll<HTMLElement>('.it')].map((one) => one.getBoundingClientRect());
		const top = box.getBoundingClientRect().top;
		from = items.indexOf(item);
		pitch = boxes[from].height + (boxes.length > 1 ? boxes[1].top - boxes[0].bottom : 0);
		centers = boxes.filter((_, j) => j !== from).map((one) => one.top - top + one.height / 2);
		dragId = item.id;
		dy = 0;
		target = from;
		const move = (m: PointerEvent) => {
			const at = row.getBoundingClientRect();
			const bounds = box.getBoundingClientRect();
			dy = keepInside(m.clientY - startY, at.top - dy, at.height, bounds.top, bounds.bottom);
			const finger = m.clientY - box.getBoundingClientRect().top;
			target = centers.filter((center) => center < finger).length;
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
			// Where the hand left it, to bring it from there into its room.
			const left = row.getBoundingClientRect().top;
			const from = items.indexOf(item);
			const rest = items.filter((i) => i !== item);
			dragId = null;
			dy = 0;
			if (target !== from) {
				const next = [...rest];
				next.splice(target, 0, item);
				commit(next, item);
			}
			if (!calm()) void tick().then(() => land(row, left));
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
	}

	/** Brings a row let go `left` px from the top of the screen into its place with the spring, as what the hand moved does (12 Motion,
	 * Arrastre), also when it is its own place; a browser that cannot draw the spring (linear() came with Safari 17.2) gets the
	 * curve of what enters. */
	function land(row: HTMLElement, left: number) {
		const from = left - row.getBoundingClientRect().top;
		const frames = [{ transform: `translate(6px, ${from}px)` }, { transform: 'none' }];
		const duration = milliseconds(token(row, '--motion-slide'));
		for (const curve of ['--spring', '--ease-out']) {
			try {
				return void row.animate(frames, { duration, easing: token(row, curve) });
			} catch {
				// The next curve.
			}
		}
	}

	$effect(() => () => {
		clearInterval(scrolling);
		stopDrag?.();
	});
</script>

<span class="t-vh" aria-live="polite">{spoken}</span>
<div class={['t-sort', dragId && 'is-sorting']} bind:this={list}>
	{#each items as item, i (item.id)}
		<div
			class="it"
			class:no-grip={!several}
			class:is-lifted={dragId === item.id || lifted?.id === item.id}
			style:transform={dragId === item.id ? `translate(6px, ${dy}px)` : room(i) ? `translateY(${room(i)}px)` : undefined}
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
</div>
{#if several}<span class="t-help">{help}</span>{/if}
