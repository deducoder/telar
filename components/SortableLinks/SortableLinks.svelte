<script lang="ts">
	import '../shared/hold.js';
	import { tick } from 'svelte';
	import { keepInside } from '../shared/drag-bounds';
	import Grip from '../Grip/Grip.svelte';

	interface Item {
		id: string;
		label: string;
		/** A second line under the label. */
		detail?: string;
		href: string;
		/** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
	}

	interface Props {
		items: Item[];
		/** Label of the handle, e.g. "Move". */
		moveLabel: string;
		/** The sentence read after a move, e.g. "Item one, position 3 of 8". */
		announce: (item: Item, position: number, total: number) => string;
		/** The text under the list that says in which order it is shown. */
		help?: string;
		/** The new order, when a row is dropped. */
		onreorder?: (items: Item[]) => void;
	}

	let { items = $bindable(), moveLabel, announce, help, onreorder }: Props = $props();

	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';

	let spoken = $state('');
	let list: HTMLElement | undefined;
	/** Takes the listeners of a drag off the window. */
	let stopDrag: (() => void) | undefined;
	let lifted: { id: string; from: number } | null = null;
	let dragId = $state<string | null>(null);
	let dy = $state(0);

	const several = $derived(items.length > 1);

	function indexOf(id: string) {
		return items.findIndex((item) => item.id === id);
	}

	function move(id: string, to: number) {
		const from = indexOf(id);
		if (from === to || to < 0 || to >= items.length) return;
		const copy = [...items];
		const [item] = copy.splice(from, 1);
		copy.splice(to, 0, item);
		items = copy;
	}

	function say(id: string) {
		const at = indexOf(id);
		if (at >= 0) spoken = announce(items[at], at + 1, items.length);
	}

	function refocus(id: string) {
		queueMicrotask(() => list?.querySelectorAll<HTMLElement>('.t-srow > .t-grip')[indexOf(id)]?.focus());
	}

	function step(id: string, by: -1 | 1) {
		const to = indexOf(id) + by;
		if (to < 0 || to >= items.length) return;
		move(id, to);
		say(id);
		refocus(id);
	}

	function drop(id: string) {
		lifted = null;
		onreorder?.(items);
		say(id);
	}

	function cancel(id: string) {
		const from = lifted?.from ?? indexOf(id);
		lifted = null;
		move(id, from);
		say(id);
		onreorder?.(items);
		refocus(id);
	}

	function down(e: PointerEvent, id: string) {
		e.preventDefault();
		const origin = indexOf(id);
		const box = list!;
		const el = (e.currentTarget as HTMLElement).closest<HTMLElement>('.t-srow')!;
		const grab = e.clientY - el.getBoundingClientRect().top;
		dragId = id;
		dy = 0;
		/** Where the row goes to follow the finger at `y` without leaving the list. */
		const follow = (y: number) => {
			const at = el.getBoundingClientRect();
			const natural = at.top - dy;
			const bounds = box.getBoundingClientRect();
			return keepInside(y - grab - natural, natural, at.height, bounds.top, bounds.bottom);
		};
		const track = (m: PointerEvent) => {
			const others = [...(list?.querySelectorAll<HTMLElement>('.t-srow') ?? [])].filter((row) => row !== el);
			const target = others.filter((row) => {
				const box = row.getBoundingClientRect();
				return box.top + box.height / 2 < m.clientY;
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
				onreorder?.(items);
				say(id);
			}
		};
		window.addEventListener('pointermove', track);
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
	}

	$effect(() => () => stopDrag?.());
</script>

<span class="t-vh" aria-live="polite">{spoken}</span>
<div class="t-group">
	<div class="t-dl" bind:this={list}>
		{#each items as item (item.id)}
			{#snippet link()}
				<a class="t-dl-row" class:t-dl-row--2={item.detail} href={item.href} data-hold={item.hold}>
					{#if item.detail}
						<span><b>{item.label}</b><small>{item.detail}</small></span>
					{:else}
						{item.label}
					{/if}
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
				</a>
			{/snippet}
			{#if several}
				<div
					class="t-srow"
					style:transform={dragId === item.id ? `translateY(${dy}px)` : undefined}
					style:background-color={dragId === item.id ? 'var(--surface-raised)' : undefined}
					style:box-shadow={dragId === item.id ? 'var(--elevation)' : undefined}
					style:position={dragId === item.id ? 'relative' : undefined}
				>
					<Grip
						label={moveLabel}
						style="touch-action:none"
						onpointerdown={(e) => down(e, item.id)}
						onlift={() => (lifted = { id: item.id, from: indexOf(item.id) })}
						onmove={(by) => step(item.id, by)}
						ondrop={() => drop(item.id)}
						oncancel={() => cancel(item.id)}
					/>
					{@render link()}
				</div>
			{:else}
				{@render link()}
			{/if}
		{/each}
	</div>
</div>
{#if help}<span class="t-help" style:margin-top="var(--space-2)">{help}</span>{/if}
