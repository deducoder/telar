<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import '../shared/hold.js';
	import Menu from '../Menu/Menu.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { milliseconds, token } from '../shared/motion';
	import { hearWay } from './going';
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
	/** The room around a name when the bar is small. */
	const SMALL_AIR = 28;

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
	/** What the bar leaves at each side when it is small, in px. */
	let cut = $state(0);
	const names = new Set<HTMLElement>();
	function measure() {
		if (!bar || !names.size) return;
		const room = Math.min(bar.clientWidth - EDGES, WIDEST) - FRAME;
		const widest = Math.max(...[...names].map((name) => name.scrollWidth));
		own = widest + AIR > room / names.size;
		cut = own ? 0 : Math.max(0, (room - names.size * (widest + SMALL_AIR)) / 2);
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

	// Going down the page it is smaller, with only the names. Its box changes at once and what is seen of it goes there: its surface with a
	// clip in the CSS, and each action from where it was
	let small = $state(false);
	let more = $state(false);
	// Its menu goes with the bar, or with the actions it had, and does not come back open
	$effect(() => {
		if (!shown || !rest.length) more = false;
	});
	/** The last movement of each action and of the bar. */
	const moving = new WeakMap<HTMLElement, Animation>();
	/** Stops what is moving, which is drawn at once where it goes. */
	function stop(one: HTMLElement) {
		moving.get(one)?.cancel();
		one.style.transform = '';
	}
	/** Takes something to its place from `x` and `y` px away from it. */
	function move(one: HTMLElement, x: number, y: number, timing: KeyframeAnimationOptions) {
		const start = `translate(${x}px,${y}px)`;
		// Safari may draw a frame before the animation starts: until it has, it is held where it was
		one.style.transform = start;
		const movement = one.animate([{ transform: start }, { transform: 'none' }], timing);
		moving.set(one, movement);
		const free = () => {
			if (moving.get(one) === movement) one.style.transform = '';
		};
		// One that is cancelled was replaced by another, which holds it now
		movement.ready.then(() => requestAnimationFrame(free), () => {});
	}
	const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
	const timed = (name: string) => ({ duration: milliseconds(token(bar!, name)), easing: token(bar!, '--ease-out') || 'ease-out' });
	const middles = () => [...names].map((name) => ({ face: name.parentElement!, box: name.getBoundingClientRect() }));
	function resize(down: boolean) {
		// The menu is over the button that opened it
		if (down === small || more) return;
		const before = middles();
		for (const { face } of before) stop(face);
		small = down;
		flushSync();
		if (calm()) return;
		const timing = timed('--motion-slide');
		middles().forEach(({ face, box }, at) => {
			const was = before[at].box;
			const [x, y] = [was.left + was.width / 2 - box.left - box.width / 2, was.top - box.top];
			move(face, x, y, timing);
		});
	}
	$effect(() => {
		if (!shown) return;
		// It comes whole, not on its way from the size it went with
		if (untrack(() => small)) {
			small = false;
			flushSync();
			for (const one of bar!.getAnimations({ subtree: true })) if ('transitionProperty' in one && one.transitionProperty !== 'visibility' && (one.effect as KeyframeEffect).target !== bar) one.finish();
		}
		// A list that is a box only in a wide window, as in `AppShell`, leaves the page to scroll in a narrow one
		const page = (down: boolean) => (!scroller || getComputedStyle(scroller).overflowY === 'visible') && resize(down);
		const stops = [hearWay(undefined, page), scroller && hearWay(scroller, resize)];
		return () => stops.forEach((stop) => stop?.());
	});

	// In a frame with a side navigation it is in the middle of the list, not of the window. The navigation takes its new width at once and is
	// drawn on its way there: the bar goes with it, in the same time. The CSS uses these sides from 1024
	$effect(() => {
		const main = bar!.closest<HTMLElement>('.t-desk-main,.t-app>.t-screen-body');
		if (!main || typeof ResizeObserver === 'undefined') return;
		let seen: number | undefined;
		const place = () => {
			const was = bar!.getBoundingClientRect();
			stop(bar!);
			const [list, now, sides] = [main.getBoundingClientRect(), bar!.getBoundingClientRect(), getComputedStyle(bar!)];
			bar!.style.setProperty('--t-chosen-left', `${list.left + parseFloat(getComputedStyle(main).paddingLeft) - now.left + parseFloat(sides.left)}px`);
			bar!.style.setProperty('--t-chosen-right', `${now.right + parseFloat(sides.right) - list.right}px`);
			const at = bar!.getBoundingClientRect();
			const x = (was.left + was.right - at.left - at.right) / 2;
			// The first time it has no place to come from, and with the window it goes at once, as the page does
			if (shown && seen === innerWidth && Math.abs(x) >= 1 && !calm()) move(bar!, x, 0, timed('--motion-base'));
			seen = innerWidth;
		};
		const watch = new ResizeObserver(() => untrack(place));
		watch.observe(main);
		return () => watch.disconnect();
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
		if (!shown) held = !!home?.within();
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

<div bind:this={bar} class={['t-chosenbar', shown && 'is-open', small && 'is-small']} style:--t-chosen-cut="{cut}px" role="group" aria-label={label} inert={!shown} {@attach watched}>
	<span class="t-chosenbar-shape"></span>
	<div class={['t-chosenbar-body', own && 'is-own']}>
		{#each seen as action, at (at)}
			<button type="button" class="t-chosenbar-act" disabled={action.disabled} onclick={() => action.onclick?.()}>{@render face(action)}</button>
		{/each}
		{#if rest.length}
			<Menu
				bind:open={more}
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
