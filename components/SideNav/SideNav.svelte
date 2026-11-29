<script lang="ts">
	import '../shared/hold.js';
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
		/** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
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

	import { desk } from '../shared/desktop-state.svelte';
	import { milliseconds, token } from '../shared/motion';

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

	// The width is the new one from the first frame, so what is beside the navigation is already where it ends; a clip shows the
	// width it had and moves to the width it has (12 Motion: the width never animates). Folding keeps the old box, held by a
	// negative margin so the layout does not wait for it, until the clip has taken it to the width of the fold.
	// The width it had is read just before the change, never at mount: Safari can mount the screen before its styles apply.
	let nav = $state<HTMLElement>();
	let before: number | undefined;
	let running: { animation: Animation; nav: HTMLElement; box: number } | undefined;

	function settle() {
		if (!running) return;
		const { animation, nav } = running;
		running = undefined;
		for (const property of ['width', 'margin-right', 'position', 'z-index']) nav.style.removeProperty(property);
		animation.cancel();
	}

	/** How wide the part of the navigation that shows is: the box the clip works on less what it hides now. */
	function visible(node: HTMLElement, box: number) {
		const sides = getComputedStyle(node).clipPath.match(/^inset\(([^)]*?)(?: round|\))/)?.[1].trim().split(/\s+/).map(parseFloat);
		if (!sides) return box;
		return box - (sides[1] ?? sides[0]);
	}

	$effect.pre(() => {
		void folded;
		if (!nav) return;
		// A clip that is running is left from the width it shows, not from the one the layout had when it started.
		before = running ? visible(nav, running.box) : nav.offsetWidth;
		settle();
	});

	$effect(() => {
		void folded;
		if (!nav) return;
		const width = nav.offsetWidth;
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const duration = milliseconds(token(nav, '--motion-base'));
		if (!before || Math.abs(before - width) < 0.5 || !duration || calm || !nav.animate) return;
		const delta = Math.abs(width - before);
		const cut = (right: number) => `inset(0px ${right}px 0px 0px round ${getComputedStyle(nav!).borderRadius})`;
		const opening = width > before;
		if (!opening) {
			nav.style.width = `${before}px`;
			nav.style.marginRight = `${-delta}px`;
			nav.style.position = 'relative';
			nav.style.zIndex = '1';
		}
		const animation = nav.animate(
			{ clipPath: opening ? [cut(delta), cut(0)] : [cut(0), cut(delta)] },
			{ duration, easing: token(nav, '--ease-out'), fill: 'forwards' }
		);
		running = { animation, nav, box: opening ? width : before };
		animation.onfinish = settle;
	});

	$effect(() => settle);

	const shown = (count: number) => (count > 99 ? '99+' : String(count));
</script>

{#snippet link(item: Item, end: boolean)}
	<a href={item.href} data-hold={item.hold} title={item.label} class:t-sidenav-end={end} aria-current={item.current ? 'page' : undefined}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={item.icon} /></svg>
		<span>{item.label}</span>
		{#if item.count}<span class="t-badge" aria-label={item.countLabel}>{shown(item.count)}</span>{/if}
	</a>
{/snippet}

<nav bind:this={nav} class="t-sidenav" class:is-collapsed={folded} aria-label={label}>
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
