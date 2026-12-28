<script lang="ts">
	import '../shared/hold.js';
	import { untrack, type Snippet } from 'svelte';
	import { byKeyboard } from '../Layer/Layer.svelte';
	import { GAP, anchored } from '../shared/anchored.svelte';
	import { focusable } from '../shared/focusable';
	import { reach } from '../shared/reach.svelte';

	interface Props {
		/** What a screen reader calls the box, and its button when it only has an icon. It is not drawn. */
		label: string;
		open?: boolean;
		/** The classes of the button that opens it. */
		triggerClass?: string;
		/** The side it takes; the other one when it does not fit there. */
		side?: 'bottom' | 'top';
		/** Where it lines up with its button. */
		align?: 'start' | 'center' | 'end';
		/** What is seen in the button: a text or an icon. */
		trigger: Snippet;
		/** Over the content, always in sight. */
		header?: Snippet;
		/** What scrolls when it does not fit in the window. */
		children: Snippet;
		/** Under the content, always in sight. */
		footer?: Snippet;
	}

	let { label, open = $bindable(false), triggerClass = '', side = 'bottom', align = 'end', trigger, header, children, footer }: Props = $props();

	const uid = $props.id();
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
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		}
	});

	$effect(() => {
		if (!place.shown || !panel) return;
		untrack(() => {
			const first = focusable(body!).find((one) => !one.hasAttribute('data-scrolls')) ?? (panel!.classList.contains('is-tall') ? body! : panel!);
			if (!byKeyboard()) first.setAttribute('data-quiet', '');
			first.focus({ preventScroll: true });
		});
	});

	// What is in it can grow or shrink while it is open, and the product can ask for another place
	$effect(() => {
		void [side, align];
		if (!place.shown || !panel || typeof ResizeObserver === 'undefined') return;
		// Only another size of the content is another room: the height the box takes to fit is not
		let size: string | undefined;
		const sizes = new ResizeObserver(() => {
			const now = `${panel!.offsetWidth} ${panel!.offsetHeight - body!.offsetHeight + body!.scrollHeight}`;
			if (now !== size) place.look();
			size = now;
		});
		sizes.observe(panel);
		for (const one of body!.children) sizes.observe(one);
		return () => sizes.disconnect();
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
</script>

<div bind:this={wrap} style="position:relative;display:inline-block">
	<button
		bind:this={button}
		type="button"
		class={triggerClass}
		aria-haspopup="dialog"
		aria-expanded={place.shown}
		aria-controls="{uid}-box"
		aria-label={bare ? label : undefined}
		onclick={place.toggle}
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
</div>
