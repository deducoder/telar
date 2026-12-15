<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import TabBar from '../TabBar/TabBar.svelte';
	import '../shared/hold.js';

	type Bar = ComponentProps<typeof TabBar>;

	const ARROW = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';

	interface Props {
		/** The title of the screen, in its header. */
		title: string;
		/** A page opened from another one: the arrow back to `href`, read as `label`. Over the title on a phone, at its left on a desktop. */
		back?: { href: string; label: string };
		/** The buttons at the end of the header. */
		actions?: Snippet;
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

	let { title, back, actions, children, nav, panel, summary, tabs, current, label, onselect, onreselect }: Props = $props();
</script>

<!-- One markup for both frames: the CSS draws the tab screen under 1024 and the desktop from 1024, from the first paint and without JavaScript. -->
<div class="t-screen t-app">
	<div class="t-app-nav">{@render nav()}</div>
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
	{#if panel}<div class="t-app-panel">{@render panel()}</div>{/if}
	{#if summary}{@render summary()}{/if}
	<div class="t-tabbar-wrap"><TabBar {tabs} {current} {label} {onselect} {onreselect} /></div>
</div>
