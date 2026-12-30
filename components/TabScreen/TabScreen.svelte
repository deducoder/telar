<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import AppBar from '../AppBar/AppBar.svelte';
	import TabBar from '../TabBar/TabBar.svelte';
	import '../shared/hold.js';

	type Bar = ComponentProps<typeof TabBar>;
	interface Props {
		/** The name of the tab, the title of its header. */
		title: string;
		/** One sentence under the title. */
		subtitle?: string;
		/** The state of what the screen shows, beside its title: a `Badge`. */
		status?: Snippet;
		/** A page opened from another one, as the sections of a business from its tab: the arrow back in the line over the title, to `href`, read as `label`. The tab bar, when there is one, stays with its tab marked. */
		back?: { href: string; label: string; name?: string };
		/** The right of the header, in the line of the arrow when there is one: create alone, or as the left half of the pill (`t-headpill`) with the alternative at its right. A tab screen has no floating button. */
		actions?: { label: string; icon: string; onclick?: () => void; href?: string }[] | Snippet;
		/** The name of the button that opens the menu, when `actions` is a list. */
		moreLabel?: string;
		/** The name of the buttons of that list as a group, when there are two or more. */
		actionsLabel?: string;
		/** While the page scrolls, the buttons of the header stay at the top and the title goes with them. */
		sticky?: boolean;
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
	let { title, subtitle, status, back, actions, moreLabel, actionsLabel, sticky = false, children, summary, tabs, current, label, onselect, onreselect }: Props & ({ tabs: Bar['tabs']; current: number; label: string } | { tabs?: undefined }) = $props();
</script>

<div class="t-screen">
	<div class="t-screen-body">
		<AppBar {title} {subtitle} {status} {back} {actions} {moreLabel} {actionsLabel} {sticky} />
		{@render children()}
	</div>
	{#if summary}{@render summary()}{/if}
	{#if tabs?.length}
		<div class="t-tabbar-wrap"><TabBar {tabs} current={current!} label={label!} {onselect} {onreselect} /></div>
	{/if}
</div>
