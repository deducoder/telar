<script lang="ts">
	import '../shared/hold.js';
	import Menu from '../Menu/Menu.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { homeOf } from './home';
	import { makeRoom, pageOf } from './room';

	interface Action {
		/** What it does, in one verb: «Exportar». It is always drawn, and it is what a screen reader says. */
		label: string;
		/** Path data of a 960-unit icon, as in `t-ico`. */
		icon: string;
		onclick?: () => void;
		/** It does not apply to what is chosen: it is drawn off in its place and does nothing. */
		disabled?: boolean;
	}

	interface Props {
		/** What can be done with what is chosen, in the order it is seen. */
		actions: Action[];
		/** Something is chosen: the bar is in view. */
		open?: boolean;
		/** What a screen reader calls the bar: «Con lo elegido». */
		label: string;
		/** The text of the button that opens the other actions: «Más». It is needed with four actions or more. */
		moreLabel?: string;
		/** What scrolls under the bar, when it is not the page. */
		scroller?: HTMLElement;
	}

	let { actions, open = false, label, moreLabel, scroller }: Props = $props();

	const MORE =
		'M240-400q-33 0-56.5-23.5T160-480q0-33 23.5-56.5T240-560q33 0 56.5 23.5T320-480q0 33-23.5 56.5T240-400Zm240 0q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm240 0q-33 0-56.5-23.5T640-480q0-33 23.5-56.5T720-560q33 0 56.5 23.5T800-480q0 33-23.5 56.5T720-400Z';

	/** The bar never goes past this, in px, with the 16 at each side of the window. */
	const WIDEST = 432;
	const EDGES = 32;
	/** The border and the room of the bar around its actions, and the least room around a name. */
	const FRAME = 10;
	const AIR = 8;

	const shown = $derived(open && actions.length > 0);
	// Up to three are in view. With more, the first two, and a menu has the others
	const seen = $derived(actions.length > 3 ? actions.slice(0, 2) : actions);
	const rest = $derived(actions.slice(seen.length));
	$effect(() => {
		if (rest.length && !moreLabel) warnOnce('ActionBar', 'with four actions or more it needs `moreLabel`, the text of the button that opens the others.');
	});
	let bar = $state<HTMLElement>();

	// Its actions are as wide as each other. When a name does not fit so, each one takes the room its own name asks for
	let own = $state(false);
	const names = new Set<HTMLElement>();
	function measure() {
		if (!bar || !names.size) return;
		const room = Math.min(bar.clientWidth - EDGES, WIDEST) - FRAME;
		own = Math.max(...[...names].map((name) => name.scrollWidth)) + AIR > room / names.size;
	}
	// The letters arrive after the bar, and the window changes: both are heard in the sizes
	let sizes: ResizeObserver | undefined;
	function watched(one: HTMLElement) {
		if (typeof ResizeObserver === 'undefined') return;
		sizes ??= new ResizeObserver(measure);
		sizes.observe(one);
		return () => sizes!.unobserve(one);
	}
	function named(name: HTMLElement) {
		names.add(name);
		const stop = watched(name);
		return () => {
			names.delete(name);
			stop?.();
		};
	}
	$effect(() => {
		// A name that is cut keeps its size when it changes
		void [...seen.map((action) => action.label), moreLabel];
		measure();
	});

	// The last row of the list stops above it. The frames of Telar know it from their CSS
	$effect(() => {
		if (shown && !bar!.closest('.t-screen,.t-desk')) return makeRoom(scroller ?? pageOf(bar!));
	});

	// When the bar goes with the focus in it, as when its action leaves nothing chosen, the focus goes back to where it was
	let home: ReturnType<typeof homeOf> | undefined;
	let held = false;
	$effect(() => {
		home = homeOf(bar!);
		return home.stop;
	});
	$effect.pre(() => {
		if (!shown) held = !!bar?.contains(document.activeElement);
	});
	$effect(() => {
		if (shown || !held) return;
		held = false;
		home?.back()?.focus({ preventScroll: true });
	});
</script>

{#snippet face(action: Pick<Action, 'label' | 'icon'>)}
	<span class="t-chosenbar-face"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={action.icon} /></svg><span class="t-chosenbar-name" {@attach named}>{action.label}</span></span>
{/snippet}

<div bind:this={bar} class={['t-chosenbar', shown && 'is-open']} role="group" aria-label={label} inert={!shown} {@attach watched}>
	<div class={['t-chosenbar-body', own && 'is-own']}>
		<span class="t-chosenbar-shape"></span>
		{#each seen as action, at (at)}
			<button type="button" class="t-chosenbar-act" disabled={action.disabled} onclick={() => action.onclick?.()}>{@render face(action)}</button>
		{/each}
		{#if rest.length}
			<Menu
				items={rest.map((action, at) => ({ value: `${at}`, label: action.label, icon: action.icon, off: action.disabled }))}
				label={moreLabel || label}
				triggerClass="t-chosenbar-act"
				onselect={(at) => rest[Number(at)].onclick?.()}
			>
				{#snippet trigger()}{@render face({ label: moreLabel ?? '', icon: MORE })}{/snippet}
			</Menu>
		{/if}
	</div>
</div>
