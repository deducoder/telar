<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import TabBar from '../TabBar/TabBar.svelte';
	import '../shared/hold.js';

	type Bar = ComponentProps<typeof TabBar>;

	interface Props {
		/** The name of the tab, the title of its header. */
		title: string;
		/** The right of the header: create alone, or as the left half of the pill (`t-headpill`) with the alternative at its right. A tab screen has no floating button. */
		actions?: Snippet;
		/** The content, under the header: 16 from the sides and 24 between blocks. */
		children: Snippet;
		/** The summary bar of a selection in course (`SummaryBar`): it goes 16 above the tabs and the content stops 24 above it. */
		summary?: Snippet;
		tabs: Bar['tabs'];
		/** Index of the tab where the person is. */
		current: number;
		/** The name of the tab bar for a screen reader. */
		label: string;
		onselect?: Bar['onselect'];
		onreselect?: Bar['onreselect'];
	}

	let { title, actions, children, summary, tabs, current, label, onselect, onreselect }: Props = $props();
</script>

<div class="t-screen">
	<div class="t-screen-body">
		<header class="t-pagehead t-pagehead--tab">
			<h1>{title}</h1>
			{#if actions}{@render actions()}{/if}
		</header>
		{@render children()}
	</div>
	{#if summary}{@render summary()}{/if}
	<div class="t-tabbar-wrap"><TabBar {tabs} {current} {label} {onselect} {onreselect} /></div>
</div>
