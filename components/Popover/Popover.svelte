<script module lang="ts">
	// Only one is open at a time, with the ones that hold it: the one that opens closes the others
	const opened = new Set<{ wrap: HTMLElement; close: () => void }>();
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { tick, untrack, type Snippet } from 'svelte';
	import { byKeyboard, isUnder, layerIsOpen } from '../Layer/Layer.svelte';
	import { GAP, anchored, onPersonScroll } from '../shared/anchored.svelte';
	import { focusable } from '../shared/focusable';
	import { isRow } from '../shared/in-list';
	import { escapeCloses } from '../shared/over-layer';
	import { keyboardIsOpen } from '../shared/floor';
	import { reach } from '../shared/reach.svelte';

	interface Props {
		/** What a screen reader calls the box, and its button when it only has an icon. It is not drawn. */
		label: string;
		open?: boolean;
		/** The classes of the button that opens it. With `t-dl-row` or `t-row` the whole row is the button. */
		triggerClass?: string;
		/** The side it takes; the other one when it does not fit there. */
		side?: 'bottom' | 'top';
		/** Where it lines up with its button. */
		align?: 'start' | 'center' | 'end';
		/** It stays open, next to its button, while the page scrolls. Without it, a scroll closes it. */
		keepOnScroll?: boolean;
		/** Before Escape, a press out of it or a scroll closes it, with which of them it was; `false` keeps it open. It does not hear what the product closes. */
		beforeclose?: (by: 'escape' | 'outside' | 'scroll') => boolean | void;
		/** What is seen in the button: a text or an icon. */
		trigger: Snippet;
		/** Over the content, always in sight. */
		header?: Snippet;
		/** What scrolls when it does not fit in the window. */
		children: Snippet;
		/** Under the content, always in sight. */
		footer?: Snippet;
	}

	let { label, open = $bindable(false), triggerClass = '', side = 'bottom', align = 'end', keepOnScroll = false, beforeclose, trigger, header, children, footer }: Props = $props();

	const uid = $props.id();
	const listed = isRow();
	let wrap = $state<HTMLElement>();
	let button = $state<HTMLElement>();
	let panel = $state<HTMLElement>();
	let body = $state<HTMLElement>();
	const content = reach();

	/** As little of the content as is worth scrolling. With less than that at both sides of its button, the box goes over it. */
	const LEAST = 64;
	/** The side the product asked for when it was last placed. */
	let wanted: string | undefined;

	/** On its side while it is whole there, or on the one with more room; then only its content scrolls. */
	function fit(above: number, below: number, up?: boolean): boolean {
		const first = wanted === side && up !== undefined ? up : side === 'top';
		wanted = side;
		const zones = panel!.offsetHeight - body!.offsetHeight;
		const whole = zones + body!.scrollHeight;
		const [here, there] = first ? [above, below] : [below, above];
		const goes = whole > here && there > here ? !first : first;
		const window = (globalThis.visualViewport?.height ?? innerHeight) - 2 * GAP;
		const most = Math.min(window, Math.max(goes ? above : below, Math.min(whole, zones + LEAST)));
		// Its sizes are counted in whole px: less than one more than its room is still whole
		const tall = whole >= most + 1;
		const height = tall ? `${most}px` : '';
		panel!.classList.toggle('is-tall', tall);
		if (panel!.style.maxHeight !== height) panel!.style.maxHeight = height;
		return goes;
	}

	const place = anchored({
		over: true,
		steady: true,
		fit,
		get align() {
			return align;
		},
		get side() {
			return side;
		},
		get wrap() {
			return wrap;
		},
		get trigger() {
			return button;
		},
		get panel() {
			return panel;
		},
		// A layer that opened over it, as a question of the product, has the touches and the keys: they are not out of the box
		beforeclose(by) {
			if (isUnder(wrap!) || beforeclose?.(by) === false) return false;
			if (by === 'outside') keepFocus();
		},
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		}
	});

	// A person who scrolls goes on to something else. With the keyboard of a phone open for a field of the box, they look for that field
	$effect(() => {
		if (!open || !wrap || keepOnScroll) return;
		return untrack(() =>
			onPersonScroll(wrap!, () => {
				if ((wrap!.contains(document.activeElement) && keyboardIsOpen()) || isUnder(wrap!) || beforeclose?.('scroll') === false) return;
				place.close(false);
			})
		);
	});

	/** The browser takes the focus from the button when what is pressed takes none; then it goes back to it. With a finger that comes only as it lifts. */
	function keepFocus() {
		const wait = new AbortController();
		const { signal } = wait;
		const back = () => {
			wait.abort();
			setTimeout(() => (!document.activeElement || document.activeElement === document.body) && button?.focus({ preventScroll: true }));
		};
		document.addEventListener('mousedown', back, { signal });
		// A finger held down may lift without it: the next press is another one
		for (const type of ['pointercancel', 'pointerdown']) document.addEventListener(type, () => wait.abort(), { signal, capture: true });
	}

	/** Escape closes what is on top: something open inside it goes first, and a layer that opened in it answers on its own. */
	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open || event.isComposing || isUnder(wrap!)) return;
		const layer = (event.target as Element).closest('[aria-modal="true"]');
		if (layer && wrap!.contains(layer)) return;
		event.stopPropagation();
		escapeCloses(wrap!, event);
	}
	/** The same key with the focus out of the box and of its button. Inside a layer, the layer sees to it. */
	function elsewhere(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open || event.defaultPrevented || event.isComposing || layerIsOpen()) return;
		escapeCloses(wrap!, event);
	}

	/** The keyboard that leaves the box is as a touch out of it, and the focus goes on where it was going. */
	function onfocusout(event: FocusEvent) {
		const to = event.relatedTarget as Node | null;
		if (!open || !to || wrap!.contains(to) || isUnder(wrap!) || (to as Element).closest?.('[aria-modal="true"]')?.contains(wrap!) === false) return;
		if (beforeclose?.('outside') !== false) place.close(false);
	}

	$effect(() => {
		if (!place.shown || !panel) return;
		untrack(() => {
			const first = focusable(body!).find((one) => !one.hasAttribute('data-scrolls')) ?? (panel!.classList.contains('is-tall') ? body! : panel!);
			if (!byKeyboard()) first.setAttribute('data-quiet', '');
			first.focus({ preventScroll: true });
		});
	});

	// Closed by the product from inside the box, as with its X: what had the focus can no longer have it
	let was = false;
	$effect.pre(() => {
		if (open) was = true;
		else if (was) {
			was = false;
			if (panel?.contains(document.activeElement)) void tick().then(() => button?.focus({ preventScroll: true }));
		}
	});

	$effect(() => {
		if (!open || !wrap) return;
		const mine = { wrap, close: () => place.close(false) };
		// The last one first: it can be inside another one that goes too. One under a layer waits there, as all that is under it
		for (const one of [...opened].reverse()) if (!one.wrap.contains(wrap) && (!isUnder(one.wrap) || isUnder(wrap))) one.close();
		opened.add(mine);
		return () => void opened.delete(mine);
	});

	// What is in it can grow or shrink while it is open, and the product can ask for another place
	$effect(() => {
		void [side, align];
		if (!place.shown || !panel || typeof ResizeObserver === 'undefined') return;
		// Only another size of the content is another room: the height the box takes to fit is not
		let size: string | undefined;
		let frame = 0;
		const sizes = new ResizeObserver(() => {
			const now = `${panel!.offsetWidth} ${panel!.offsetHeight - body!.offsetHeight + body!.scrollHeight}`;
			if (now === size) return;
			size = now;
			// The box takes its new height here, before it is painted. An observer that saw it change in its own turn would be an error in the
			// page: it looks again in the next frame, which says all the sizes anew
			sizes.disconnect();
			place.look();
			frame = requestAnimationFrame(observe);
		});
		function observe() {
			sizes.observe(panel!);
			for (const one of body!.children) sizes.observe(one);
		}
		observe();
		return () => {
			cancelAnimationFrame(frame);
			sizes.disconnect();
		};
	});

	// Over the box that holds it, it would also be over a layer that opened later: it is not seen until that one goes
	$effect(() => {
		if (!open || !place.lifted) return;
		const box = panel!.parentElement!;
		let frame = requestAnimationFrame(function look() {
			frame = requestAnimationFrame(look);
			box.toggleAttribute('data-under', isUnder(box));
		});
		return () => {
			cancelAnimationFrame(frame);
			box.removeAttribute('data-under');
		};
	});

	/** A button with only an icon takes the name of the box; one with a text is named by it. */
	let bare = $state(false);
	function named(one: HTMLElement) {
		const read = () => (bare = !one.textContent!.trim() && !one.querySelector('[aria-label],[aria-labelledby],img[alt]:not([alt=""])'));
		read();
		const changes = new MutationObserver(read);
		changes.observe(one, { subtree: true, childList: true, characterData: true });
		return () => changes.disconnect();
	}

	const row = $derived(/(^|\s)t-(dl-)?row(\s|$)/.test(triggerClass));
</script>

<svelte:document onkeydown={elsewhere} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svelte:element this={listed ? 'li' : 'div'} bind:this={wrap} class={row ? 't-popover-row' : undefined} style={row ? undefined : 'position:relative;display:inline-block'} {onkeydown} {onfocusout}>
	<button
		bind:this={button}
		type="button"
		class={triggerClass}
		aria-haspopup="dialog"
		aria-expanded={place.shown}
		aria-controls="{uid}-box"
		aria-label={bare ? label : undefined}
		onclick={() => {
			place.toggle();
			// Safari gives no focus to a button that is pressed
			if (!open) button!.focus({ preventScroll: true });
		}}
		{@attach named}
	>
		{@render trigger()}
	</button>
	<!-- It stays in the page while it is closed, as the menu does: to be measured, and to go back to its button -->
	<div
		class="t-menu-wrap t-popover-wrap"
		class:t-menu-wrap--start={place.left !== undefined}
		class:t-menu-wrap--up={place.up}
		class:is-closed={!place.shown}
		inert={!place.shown}
		style:position={place.paged ? 'absolute' : undefined}
		style:left={place.left === undefined ? undefined : `${place.left}px`}
		style:top={place.top !== undefined ? `${place.top}px` : place.up ? undefined : `calc(100% + ${GAP}px)`}
		style:bottom={place.top === undefined && place.up ? `calc(100% + ${GAP}px)` : undefined}
	>
		<span class="t-menu-shadow"></span>
		<div bind:this={panel} id="{uid}-box" class="t-popover" role="dialog" aria-label={label} tabindex="-1">
			{#if header}<div class="t-popover-head">{@render header()}</div>{/if}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div
				bind:this={body}
				class="t-popover-body"
				role={content.scrolls ? 'group' : undefined}
				aria-label={content.scrolls ? label : undefined}
				tabindex={content.scrolls ? 0 : -1}
				data-scrolls={content.scrolls ? '' : undefined}
				{@attach content.attach}
			>
				{@render children()}
			</div>
			{#if footer}<div class="t-popover-foot">{@render footer()}</div>{/if}
		</div>
		{#if place.points !== null}<span class={['t-arrow', place.up && 't-arrow--down']} style:left={place.points === undefined ? undefined : `${place.points}px`}></span>{/if}
	</div>
</svelte:element>
