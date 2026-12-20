<script lang="ts">
	import '../shared/hold.js';
	import { MediaQuery } from 'svelte/reactivity';
	import { markTabStep } from '../shared/page-change';

	interface Tab {
		href: string;
		label: string;
		/** The path of the icon, from the iconography of the tokens. */
		icon: string;
		/** What waits for the person here. Shown up to 9+; nothing for 0. */
		count?: number;
		/** The full sentence of the count for a screen reader, e.g. "12 pending". */
		countLabel?: string;
		/** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
	}

	interface Props {
		tabs: Tab[];
		/** Index of the tab where the person is. */
		current: number;
		label: string;
		/** The container that scrolls the content; the window when it is not given. */
		scroller?: HTMLElement;
		onselect?: (index: number) => void;
		onreselect?: (index: number) => void;
	}

	let { tabs, current, label, scroller, onselect, onreselect }: Props = $props();

	const tablet = new MediaQuery('min-width: 600px');

	// Which way the indicator travels, set before --shown changes so its leading edge is the one that leaves first.
	let last = current;
	let dir = $state<'r' | 'l'>('r');
	$effect.pre(() => {
		if (current === last) return;
		dir = current > last ? 'r' : 'l';
		last = current;
	});

	// The page the tab leads to is the one on screen, whatever its query or hash says.
	const here = (href: string) => {
		const clean = (path: string) => path.replace(/\/+$/, '') || '/';
		return clean(new URL(href, location.href).pathname) === clean(location.pathname);
	};

	function tap(e: MouseEvent, index: number) {
		if (index !== current) {
			// The change of page that this tap starts steps toward the side of the tab
			markTabStep(current, index, tabs[index].href);
			onselect?.(index);
			return;
		}
		// From a page below the tab, the link does its job and goes back to the tab.
		if (!here(tabs[index].href)) return;
		e.preventDefault();
		(scroller ?? window).scrollTo({ top: 0, behavior: 'smooth' });
		onreselect?.(index);
	}
</script>

<nav aria-label={label}>
	<div class="t-tabbar" class:t-tabbar--wide={tablet.current} data-dir={dir} style="--tabs:{tabs.length};--shown:{current}">
		<span class="t-tabbar-ind"></span>
		{#each tabs as tab, i (tab.href)}
			<a href={tab.href} data-hold={tab.hold} aria-current={i === current ? 'page' : undefined} onclick={(e) => tap(e, i)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={tab.icon} /></svg>
				<span>{tab.label}</span>
				{#if tab.count}
					<b class="t-tabbar-badge" aria-label={tab.countLabel}>{tab.count > 9 ? '9+' : tab.count}</b>
				{/if}
			</a>
		{/each}
	</div>
</nav>
