<script lang="ts">
	interface Item {
		href: string;
		label: string;
		/** The path of the icon, from the iconography of the tokens. */
		icon: string;
		/** What waits for the person here. Shown up to 99+; nothing for 0. */
		count?: number;
		/** The full sentence of the count for a screen reader, e.g. "3 pending". */
		countLabel?: string;
		/** The page where the person is. */
		current?: boolean;
	}

	interface Group {
		name: string;
		items: Item[];
	}

	interface Props {
		/** What the navigation is for a screen reader. */
		label: string;
		/** The identity at the top: the name of the business and its plan. Never an avatar. */
		name: string;
		plan: string;
		groups: Group[];
		/** The account, at the bottom: it never moves. */
		account: Item;
		/** What the top button says while the navigation is open and while it is collapsed. */
		collapseLabel: string;
		expandLabel: string;
		/** Where the choice of the person is kept on this device. */
		storageKey: string;
		/**
		 * Whether the navigation is collapsed. Without a value it follows the choice kept, or the window: open from 1280,
		 * collapsed from 1024 to 1279. A product that sets it, for example to make room for a side panel, is not a choice.
		 */
		collapsed?: boolean;
	}

	// The icons left_panel_close and left_panel_open of the top button.
	const CLOSE = 'M660-320v-320L500-480l160 160ZM200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm120-80v-560H200v560h120Zm80 0h360v-560H400v560Zm-80 0H200h120Z';
	const OPEN = 'M500-640v320l160-160-160-160ZM200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm120-80v-560H200v560h120Zm80 0h360v-560H400v560Zm-80 0H200h120Z';

	import { desk } from './desktop-state.svelte';

	let { label, name, plan, groups, account, collapseLabel, expandLabel, storageKey, collapsed = $bindable() }: Props = $props();

	function kept(): boolean | undefined {
		try {
			const saved = localStorage.getItem(storageKey);
			return saved === 'collapsed' ? true : saved === 'open' ? false : undefined;
		} catch {
			return undefined;
		}
	}

	if (collapsed === undefined) collapsed = kept() ?? (typeof window !== 'undefined' && window.innerWidth < 1280);

	// While a side panel is open the navigation is collapsed; the person can still open it, and it goes back to their choice when the panel closes.
	let peek = $state(false);
	$effect(() => {
		if (desk.panels === 0) peek = false;
	});
	const folded = $derived(desk.panels > 0 ? !peek : !!collapsed);

	function toggle() {
		if (desk.panels > 0) {
			peek = !peek;
			return;
		}
		collapsed = !collapsed;
		try {
			localStorage.setItem(storageKey, collapsed ? 'collapsed' : 'open');
		} catch {
			// Without storage the choice only lasts while the screen is open.
		}
	}

	const shown = (count: number) => (count > 99 ? '99+' : String(count));
</script>

{#snippet link(item: Item, end: boolean)}
	<a href={item.href} title={item.label} class:t-sidenav-end={end} aria-current={item.current ? 'page' : undefined}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={item.icon} /></svg>
		<span>{item.label}</span>
		{#if item.count}<span class="t-badge" aria-label={item.countLabel}>{shown(item.count)}</span>{/if}
	</a>
{/snippet}

<nav class="t-sidenav" class:is-collapsed={folded} aria-label={label}>
	<div class="t-sidenav-id">
		<button class="t-iconbtn t-iconbtn--plain" aria-label={folded ? expandLabel : collapseLabel} aria-expanded={!folded} onclick={toggle}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={folded ? OPEN : CLOSE} /></svg>
		</button>
		<span><b>{name}</b><small>{plan}</small></span>
	</div>
	{#each groups as group (group.name)}
		<span class="t-sidenav-group">{group.name}</span>
		{#each group.items as item (item.href)}
			{@render link(item, false)}
		{/each}
	{/each}
	{@render link(account, true)}
</nav>
