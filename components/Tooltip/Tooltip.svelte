<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { escapes, opens } from '../shared/over-layer';
	import { boxesOf, outOf, raise, scaleOf, settle, wholeIn } from '../shared/top-layer';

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
	// Where it is from the window, once it is over a box that holds it and would cut it
	let over = $state<{ left: number; top: number }>();
	let timer: ReturnType<typeof setTimeout> | undefined;

	function later(ms: number, action: () => void) {
		clearTimeout(timer);
		timer = setTimeout(action, ms);
	}

	/** Next to its button, on the side where it stays in the window: which side that is, and where from the window. */
	function place(button: HTMLElement, tip: HTMLElement) {
		const anchor = button.getBoundingClientRect();
		const { width, height } = tip.getBoundingClientRect();
		const middle = (anchor.left + anchor.right) / 2;
		const side: 'start' | 'end' | undefined = middle - width / 2 < 0 ? 'start' : middle + width / 2 > window.innerWidth ? 'end' : undefined;
		const by = scaleOf(tip);
		const gap = GAP * by;
		const below = anchor.top - gap - height < 0;
		const left = side === 'start' ? anchor.left : side === 'end' ? anchor.right - width : middle - width / 2;
		const top = below ? anchor.bottom + gap : anchor.top - gap - height;
		// `over` is the same place as its style writes it once it is over its box
		return { side, below, left, top, right: left + width, bottom: top + height, over: { left: left / by, top: top / by } };
	}

	/** In the same place, but over the box that cuts it, or could once it scrolls. */
	function lift(button: HTMLElement, tip: HTMLElement) {
		const at = place(button, tip);
		const boxes = boxesOf(button);
		if ((boxes.scrolls || !wholeIn(at, boxes)) && raise(tip)) over = place(button, tip).over;
		return at;
	}

	function show() {
		clearTimeout(timer);
		if (button && tip) {
			if (!open) {
				settle(tip);
				over = undefined;
			}
			({ side, below } = lift(button, tip));
		}
		open = true;
	}

	function hide() {
		clearTimeout(timer);
		// Over a layer that is leaving, which draws nothing in it again from its state: the tip is told here to leave too
		if (over && button?.closest('[inert]')) Object.assign(tip!.style, { opacity: '0', visibility: 'hidden', transition: '', pointerEvents: 'none' });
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
		if (!open || !button) return;
		const piece = button;
		// The layer that holds it hears the same key, before or after: it closes only the tooltip
		const onkey = (event: KeyboardEvent) => {
			if (event.key !== 'Escape') return;
			escapes(event, piece);
			hide();
		};
		const closed = opens({ piece, close: hide, pressed: false });
		document.addEventListener('keydown', onkey);
		return () => {
			closed();
			document.removeEventListener('keydown', onkey);
		};
	});

	// Over its box, it does not move with its button: it is looked at in every frame while it is open, and goes when its button does. One
	// shown by the focus as its layer arrives was placed before the layer was, so it is looked at too until a box cuts it
	$effect(() => {
		if (!open) return;
		let frame = requestAnimationFrame(function look() {
			if (!button || !tip) return;
			if (over && (button.closest('[inert]') || outOf(button.getBoundingClientRect(), boxesOf(button)))) return hide();
			const was = over;
			const now = (was ? place(button, tip) : lift(button, tip)).over;
			if (was && (now.left !== was.left || now.top !== was.top)) over = now;
			frame = requestAnimationFrame(look);
		});
		return () => cancelAnimationFrame(frame);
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
		style:left={over ? `${over.left}px` : undefined}
		style:bottom={below || over ? 'auto' : undefined}
		style:top={over ? `${over.top}px` : below ? `calc(100% + ${GAP}px)` : undefined}
		onpointerenter={() => clearTimeout(timer)}
		onpointerleave={() => later(LEAVE, hide)}
	>
		{label}
	</span>
</span>
