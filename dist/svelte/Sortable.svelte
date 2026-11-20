<script lang="ts">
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

	const GRIP = 'M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z';
	const EDGE = 48;
	const STEP = 8;

	let dragId = $state<string | null>(null);
	let dy = $state(0);
	let target = $state(0);
	let spoken = $state('');
	let list: HTMLElement | undefined;
	let scrolling: ReturnType<typeof setInterval> | undefined;

	const several = $derived(items.length > 1);
	const others = $derived(items.filter((i) => i.id !== dragId));

	function commit(next: Item[], moved: Item) {
		items = next;
		onreorder?.(next);
		spoken = announce(moved, next.indexOf(moved) + 1, next.length);
	}

	function onkeydown(e: KeyboardEvent, i: number) {
		const to = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1;
		if (to < 0 || to >= items.length) return;
		e.preventDefault();
		const grip = e.currentTarget as HTMLElement;
		const moved = items[i];
		const next = [...items];
		next.splice(i, 1);
		next.splice(to, 0, moved);
		commit(next, moved);
		queueMicrotask(() => grip.closest('.t-sort')?.querySelectorAll<HTMLElement>('.grip')[to]?.focus());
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
		dragId = item.id;
		dy = 0;
		target = items.indexOf(item);
		const move = (m: PointerEvent) => {
			dy = m.clientY - startY;
			target = dropIndex(m.clientY);
			autoscroll(nearEdge(m.clientY));
		};
		const up = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			window.removeEventListener('pointercancel', up);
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

	$effect(() => () => clearInterval(scrolling));
</script>

<span class="t-vh" aria-live="polite">{spoken}</span>
<div class="t-sort" bind:this={list}>
	{#each items as item, i (item.id)}
		{#if dragId && others[target]?.id === item.id}<div class="drop"></div>{/if}
		<div
			class="it"
			class:no-grip={!several}
			class:is-lifted={dragId === item.id}
			style:transform={dragId === item.id ? `translate(6px, ${dy}px)` : undefined}
		>
			{#if several}
				<button
					type="button"
					class="grip"
					style="touch-action:none"
					aria-label={moveLabel}
					onpointerdown={(e) => down(e, item)}
					onkeydown={(e) => onkeydown(e, i)}
				>
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={GRIP} /></svg>
				</button>
			{/if}
			<span>{item.label}{#if item.detail}<small>{item.detail}</small>{/if}</span>
		</div>
	{/each}
	{#if dragId && target >= others.length}<div class="drop"></div>{/if}
</div>
{#if several}<span class="t-help">{help}</span>{/if}
