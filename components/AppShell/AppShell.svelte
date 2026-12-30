<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import AppBar from '../AppBar/AppBar.svelte';
	import TabBar from '../TabBar/TabBar.svelte';
	import '../shared/hold.js';

	type Bar = ComponentProps<typeof TabBar>;
	interface Props {
		/** The title of the screen, in its header. */
		title: string;
		/** One sentence under the title. */
		subtitle?: string;
		/** The state of what the screen shows, beside its title: a `Badge`. */
		status?: Snippet;
		/** A page opened from another one: the arrow back to `href`, read as `label`. Over the title; on a desktop it is written, with `name` when there is one. */
		back?: { href: string; label: string; name?: string };
		/** The buttons at the end of the header. A list, the main one first, or your own. */
		actions?: { label: string; icon: string; onclick?: () => void; href?: string }[] | Snippet;
		/** The name of the button that opens the menu, when `actions` is a list. */
		moreLabel?: string;
		/** The name of the buttons of that list as a group, when there are two or more. */
		actionsLabel?: string;
		/** While the page scrolls, the buttons of the header stay at the top and the title goes with them. From 1024 the main block is what scrolls. */
		sticky?: boolean;
		/** The content, written once: under the header on a phone, in the main block on a desktop. */
		children: Snippet;
		/** The side navigation (`SideNav`): the first block from 1024. Under 1024 it is not drawn and the tab bar takes its place. */
		nav: Snippet;
		/** The side panel (`SidePanel`): the third block from 1024. Under 1024 it is not drawn. */
		panel?: Snippet;
		/** The summary bar of a selection in course (`SummaryBar`). */
		summary?: Snippet;
		tabs: Bar['tabs'];
		/** Index of the tab where the person is. */
		current: number;
		/** The name of the tab bar for a screen reader. */
		label: string;
		onselect?: Bar['onselect'];
		onreselect?: Bar['onreselect'];
	}

	let { title, subtitle, status, back, actions, moreLabel, actionsLabel, sticky = false, children, nav, panel, summary, tabs, current, label, onselect, onreselect }: Props = $props();
</script>

<!-- One markup for both frames: the CSS draws the tab screen under 1024 and the desktop from 1024, from the first paint and without JavaScript. -->
<div class="t-screen t-app">
	<div class="t-app-nav">{@render nav()}</div>
	<div class="t-screen-body">
		<AppBar {title} {subtitle} {status} {back} {actions} {moreLabel} {actionsLabel} {sticky} />
		{@render children()}
	</div>
	{#if panel}<div class="t-app-panel">{@render panel()}</div>{/if}
	{#if summary}{@render summary()}{/if}
	<div class="t-tabbar-wrap"><TabBar {tabs} {current} {label} {onselect} {onreselect} /></div>
</div>
