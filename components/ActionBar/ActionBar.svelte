<script lang="ts">
	import '../shared/hold.js';
	import { homeOf } from './home';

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
	}

	let { actions, open = false, label }: Props = $props();

	/** The bar never goes past this, in px, with the 16 at each side of the window. */
	const WIDEST = 432;
	const EDGES = 32;
	/** The border and the room of the bar around its actions, and the least room around a name. */
	const FRAME = 10;
	const AIR = 8;

	const shown = $derived(open && actions.length > 0);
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
		void actions.map((action) => action.label);
		measure();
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
		{#each actions as action, at (at)}
			<button type="button" class="t-chosenbar-act" disabled={action.disabled} onclick={() => action.onclick?.()}>{@render face(action)}</button>
		{/each}
	</div>
</div>
