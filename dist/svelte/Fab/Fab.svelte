<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import { layerIsOpen } from '../Layer/Layer.svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'type' | 'hidden' | 'children'> {
		label: string;
		/** Makes it a link (`<a>`) with the same look and folding, to open another screen without script. */
		href?: HTMLAnchorAttributes['href'];
		target?: HTMLAnchorAttributes['target'];
		/** The path of the icon, from the iconography of the tokens. */
		icon: string;
		/** Not drawn while the summary bar is visible. */
		hidden?: boolean;
		/** Sit 16 above the tab bar. */
		withTabBar?: boolean;
		/** The container that scrolls the content; the window when it is not given. */
		scroller?: HTMLElement;
	}

	let { label, icon, hidden = false, withTabBar = false, scroller, href, target, ...rest }: Props = $props();

	// Create lives in the header of the tab (`TabScreen` with `actions`): Fab keeps working until v0.12.0.
	deprecated({ component: 'Fab', name: 'Fab', replacement: 'TabScreen.actions', note: 'create lives in the header', removedIn: '0.12.0' });

	const FOLD_AFTER = 24;
	let folded = $state(false);

	// The button keeps its layout width and folds by moving three pieces with transform. How far they move
	// comes from its own width: the icon goes to the middle of the 56 circle on the right edge, the label with it.
	let fab = $state<HTMLElement>();
	let width = $state(0);
	$effect(() => {
		if (!fab) return;
		void label;
		width = fab.offsetWidth;
		if (typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(() => (width = fab!.offsetWidth));
		watch.observe(fab);
		return () => watch.disconnect();
	});
	const measures = $derived(width ? `--t-fold:${Math.max(width - 73, 0)}px;--t-span:${Math.max(width - 56, 0)}px` : undefined);

	$effect(() => {
		const el: HTMLElement | Window = scroller ?? window;
		// iOS bounces past both ends, and coming back is not scrolling: a position is read inside what the content can scroll.
		// For the window that is what it shows, which grows when the browser bar goes away and the document box does not.
		const max = () => Math.max(scroller ? scroller.scrollHeight - scroller.clientHeight : document.documentElement.scrollHeight - window.innerHeight, 0);
		const top = () => Math.min(Math.max(scroller ? scroller.scrollTop : window.scrollY, 0), max());
		let last = top();
		const onscroll = () => {
			// An open layer fixes the page where it was: the window says 0 and the document is as tall as the screen
			if (layerIsOpen()) return;
			const y = top();
			// The end can move up by itself (the bar goes away, the list gets shorter): that is not scrolling up either.
			last = Math.min(last, max());
			if (y <= 0 || y < last) folded = false;
			else if (y > last && y > FOLD_AFTER) folded = true;
			last = y;
		};
		el.addEventListener('scroll', onscroll, { passive: true });
		return () => el.removeEventListener('scroll', onscroll);
	});
</script>

{#snippet face()}
	<span class="t-fab-l"></span><span class="t-fab-m"></span><span class="t-fab-r"></span>
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>
	<span class="lbl">{label}</span>
{/snippet}

{#if !hidden}
	<div class="t-fab-wrap" class:t-fab-wrap--tabs={withTabBar}>
		{#if href !== undefined}
			<a
				bind:this={fab}
				style={measures}
				class="t-btn t-btn--primary t-btn--icon t-fab"
				class:is-collapsed={folded}
				aria-label={label}
				{href}
				{target}
				rel={target === '_blank' ? 'noopener noreferrer' : undefined}
				{...rest as HTMLAnchorAttributes}
			>
				{@render face()}
			</a>
		{:else}
			<button
				bind:this={fab}
				style={measures}
				type="button"
				class="t-btn t-btn--primary t-btn--icon t-fab"
				class:is-collapsed={folded}
				aria-label={label}
				{...rest}
			>
				{@render face()}
			</button>
		{/if}
	</div>
{/if}
