<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'children' | 'aria-label'> {
		/** The name of the button: its `aria-label` and the text of its tooltip. */
		label: string;
		buttonClass?: string;
		children: Snippet;
	}

	let { label, buttonClass = 't-iconbtn', children, ...rest }: Props = $props();

	const HOVER = 500;
	const LEAVE = 100;
	const LONG_PRESS = 500;
	const TOUCH_STAYS = 1500;
	const GAP = 8;

	let button = $state<HTMLButtonElement>();
	let tip = $state<HTMLElement>();
	let open = $state(false);
	let side = $state<'start' | 'end' | undefined>();
	let below = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function later(ms: number, action: () => void) {
		clearTimeout(timer);
		timer = setTimeout(action, ms);
	}

	function show() {
		clearTimeout(timer);
		if (button && tip) {
			const anchor = button.getBoundingClientRect();
			const box = tip.getBoundingClientRect();
			const middle = (anchor.left + anchor.right) / 2;
			side = middle - box.width / 2 < 0 ? 'start' : middle + box.width / 2 > window.innerWidth ? 'end' : undefined;
			below = anchor.top - GAP - box.height < 0;
		}
		open = true;
	}

	function hide() {
		clearTimeout(timer);
		open = false;
	}

	const touch = (event: Event) => (event as PointerEvent).pointerType === 'touch';

	function focused() {
		try {
			if (button && !button.matches(':focus-visible')) return;
		} catch {
			/* the environment has no :focus-visible: treat the focus as the keyboard's */
		}
		show();
	}

	$effect(() => {
		if (!open) return;
		const onkey = (event: KeyboardEvent) => event.key === 'Escape' && hide();
		document.addEventListener('keydown', onkey);
		return () => document.removeEventListener('keydown', onkey);
	});

	$effect(() => () => clearTimeout(timer));
</script>

<span class="t-tipwrap">
	<button
		bind:this={button}
		type="button"
		{...rest}
		class={buttonClass}
		aria-label={label}
		onpointerenter={(event) => {
			!touch(event) && later(HOVER, show);
			rest.onpointerenter?.(event);
		}}
		onpointerleave={(event) => {
			!touch(event) && later(LEAVE, hide);
			rest.onpointerleave?.(event);
		}}
		onpointerdown={(event) => {
			touch(event) && later(LONG_PRESS, show);
			rest.onpointerdown?.(event);
		}}
		onpointerup={(event) => {
			touch(event) && (open ? later(TOUCH_STAYS, hide) : clearTimeout(timer));
			rest.onpointerup?.(event);
		}}
		onpointercancel={(event) => {
			touch(event) && (open ? later(TOUCH_STAYS, hide) : clearTimeout(timer));
			rest.onpointercancel?.(event);
		}}
		onfocus={(event) => {
			focused();
			rest.onfocus?.(event);
		}}
		onblur={(event) => {
			hide();
			rest.onblur?.(event);
		}}
	>
		{@render children()}
	</button>
	<span
		bind:this={tip}
		class="t-tip"
		class:t-tip--start={side === 'start'}
		class:t-tip--end={side === 'end'}
		aria-hidden="true"
		style:opacity={open ? '1' : '0'}
		style:visibility={open ? 'visible' : 'hidden'}
		style:transition={open ? 'opacity var(--motion-fast) var(--ease-out)' : undefined}
		style:pointer-events={open ? 'auto' : 'none'}
		style:bottom={below ? 'auto' : undefined}
		style:top={below ? `calc(100% + ${GAP}px)` : undefined}
		onpointerenter={() => clearTimeout(timer)}
		onpointerleave={() => later(LEAVE, hide)}
	>
		{label}
	</span>
</span>
