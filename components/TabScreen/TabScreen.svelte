<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import TabBar from '../TabBar/TabBar.svelte';
	import '../shared/hold.js';

	type Bar = ComponentProps<typeof TabBar>;

	const ARROW = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';

	interface Props {
		/** The name of the tab, the title of its header. */
		title: string;
		/** A page opened from another one, as the sections of a business from its tab: the arrow back over the title, to `href`, read as `label`. The tab bar, when there is one, stays with its tab marked. */
		back?: { href: string; label: string };
		/** The right of the header: create alone, or as the left half of the pill (`t-headpill`) with the alternative at its right. A tab screen has no floating button. */
		actions?: Snippet;
		/** The content, under the header: 16 from the sides and 24 between blocks. */
		children: Snippet;
		/** The summary bar of a selection in course (`SummaryBar`): it goes 16 above the tabs, or on their line with no tabs, and the content stops 24 above it. */
		summary?: Snippet;
		/** The tabs of the tab bar. With none, or an empty list, the screen has no tab bar. With them, `current` and `label` go too. */
		tabs?: Bar['tabs'];
		/** Index of the tab where the person is. */
		current?: number;
		/** The name of the tab bar for a screen reader. */
		label?: string;
		onselect?: Bar['onselect'];
		onreselect?: Bar['onreselect'];
	}

	// The three of the tab bar go together: tabs ask for the one the person is on and for its name
	let { title, back, actions, children, summary, tabs, current, label, onselect, onreselect }: Props & ({ tabs: Bar['tabs']; current: number; label: string } | { tabs?: undefined }) = $props();
</script>

<div class="t-screen">
	<div class="t-screen-body">
		{#if back}
			<header class="t-pagehead">
				<a class="t-iconbtn" href={back.href} aria-label={back.label}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg></a>
				<div class="t-pagehead t-pagehead--tab">
					<h1>{title}</h1>
					{#if actions}{@render actions()}{/if}
				</div>
			</header>
		{:else}
			<header class="t-pagehead t-pagehead--tab">
				<h1>{title}</h1>
				{#if actions}{@render actions()}{/if}
			</header>
		{/if}
		{@render children()}
	</div>
	{#if summary}{@render summary()}{/if}
	{#if tabs?.length}
		<div class="t-tabbar-wrap"><TabBar {tabs} current={current!} label={label!} {onselect} {onreselect} /></div>
	{/if}
</div>
