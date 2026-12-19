<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { flushSync, tick } from 'svelte';
	import { opensUp } from '../shared/floor';
	import { EDGE, GAP, fitsAtRight, moveInMenu, placeClosed } from '../shared/menu';

	interface Item {
		value: string;
		label: string;
		danger?: boolean;
		separated?: boolean;
		/** Path data of a 960-unit icon, as in `t-ico`. */
		icon?: string;
		/** Shown but not available now: muted, focusable and announced as disabled; choosing it does nothing. */
		off?: boolean;
		/** Why an option is off, on a second line. */
		reason?: string;
		/** Makes the option a link: it renders `<a role="menuitem">` and still closes the menu. */
		href?: string;
		target?: string;
		/** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
	}

	interface Props {
		items: Item[];
		trigger: Snippet;
		label: string;
		triggerClass?: string;
		/** Makes the trigger a link that works without script (like `?whatsapp`); with script, a tap opens the menu instead of going there. */
		triggerHref?: string;
		/** Opens centered under its button, for a button that sits alone in the middle. */
		center?: boolean;
		open?: boolean;
		onselect?: (value: string) => void;
		/** The product's choice for the menu of the trigger that is a link when it is held: `menu` or `none`. Without it, telar.css decides. */
		triggerHold?: 'menu' | 'none';
	}

	let { items, trigger, label, triggerClass = '', triggerHref, center = false, open = $bindable(false), onselect, triggerHold }: Props = $props();

	const uid = $props.id();
	let wrap = $state<HTMLElement>();
	let button = $state<HTMLElement>();
	let panel = $state<HTMLElement>();
	let up = $state(false);
	let start = $state(false);
	// Where the left margin of the screen is from the trigger, for a menu that sits there
	let margin = $state(0);

	const options = () => (panel ? Array.from(panel.querySelectorAll<HTMLElement>('[role="menuitem"]')) : []);

	function close(returnFocus = true) {
		open = false;
		if (returnFocus) tick().then(() => button?.focus());
	}

	function choose(value: string) {
		if (items.find((item) => item.value === value)?.off) return;
		close();
		onselect?.(value);
	}

	function onkeydown(event: KeyboardEvent) {
		const all = options();
		if (moveInMenu(event, all)) return;
		const current = all.indexOf(document.activeElement as HTMLElement);
		switch (event.key) {
			case 'Tab':
				event.preventDefault();
				return close();
			case 'Enter':
			case ' ':
				event.preventDefault();
				if (current < 0) return;
				if (items[current].href && !items[current].off) all[current].click();
				else choose(items[current].value);
		}
	}

	// Escape with the menu open, from its button or from inside it, closes only the menu: the layer under it never hears it.
	function onescape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		event.preventDefault();
		event.stopPropagation();
		close();
	}

	// Placed while it is still closed, and shown only once its closed place is on its own side: it arrives from there, never over its button
	let shown = $state(false);

	function place() {
		const trigger = button!.getBoundingClientRect();
		const size = panel!.getBoundingClientRect();
		up = opensUp(trigger, size.height, GAP);
		start = !center && !fitsAtRight(trigger, size.width);
		margin = EDGE - wrap!.getBoundingClientRect().left;
	}

	function toggle() {
		if (open) return close(false);
		// Tapped before the menu is in the page: it opens as the product opens it, placed once it is there
		if (!panel) return void (open = true);
		placeClosed(panel!.parentElement!, () => {
			place();
			flushSync();
		});
		open = shown = true;
	}

	// Opened by the product through `open`: placed first, shown on the next frame
	$effect(() => {
		if (!open) {
			shown = false;
			return;
		}
		if (shown || !panel || !button) return;
		place();
		const frame = requestAnimationFrame(() => {
			placeClosed(panel!.parentElement!, () => {});
			shown = true;
		});
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		if (shown) options()[0]?.focus();
	});

	$effect(() => {
		if (!open) return;
		const outside = (event: Event) => {
			if (!wrap?.contains(event.target as Node)) close();
		};
		document.addEventListener('pointerdown', outside);
		return () => document.removeEventListener('pointerdown', outside);
	});
</script>

{#snippet content(item: Item)}{#if item.icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={item.icon} /></svg>{/if}{#if item.off && item.reason}<span class="t-menu-two">{item.label}<small id="{uid}-{item.value}">{item.reason}</small></span>{:else}{item.label}{/if}{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={wrap} style="position:relative;display:inline-block" onkeydown={onescape}>
	{#if triggerHref}
		<a
			bind:this={button}
			href={triggerHref}
			data-hold={triggerHold}
			class={triggerClass}
			aria-haspopup="menu"
			aria-expanded={open}
			aria-label={label}
			onclick={(event) => {
				event.preventDefault();
				toggle();
			}}
		>
			{@render trigger()}
		</a>
	{:else}
		<button
			bind:this={button}
			type="button"
			class={triggerClass}
			aria-haspopup="menu"
			aria-expanded={open}
			aria-label={label}
			onclick={toggle}
		>
			{@render trigger()}
		</button>
	{/if}
	<!-- The menu stays in the page, folded into its trigger when it is closed, so it can open from there and go back to it. -->
	<div
		class="t-menu-wrap"
		class:t-menu-wrap--start={start}
		class:t-menu-wrap--up={up}
		class:t-menu-wrap--center={center}
		class:is-closed={!shown}
		inert={!shown}
		style:width="max-content"
		style:left={start ? `${margin}px` : undefined}
		style:top={up ? undefined : `calc(100% + ${GAP}px)`}
		style:bottom={up ? `calc(100% + ${GAP}px)` : undefined}
	>
		<span class="t-menu-shadow"></span>
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div bind:this={panel} class="t-menu" role="menu" aria-label={label} {onkeydown}>
			<span class="t-menu-fill"></span>
			{#each items as item (item.value)}
				{#if item.separated}<hr />{/if}
				{#if item.href && !item.off}
					<a
						role="menuitem"
						tabindex="-1"
						href={item.href}
						data-hold={item.hold}
						target={item.target}
						rel={item.target === '_blank' ? 'noopener noreferrer' : undefined}
						class={[item.danger && 'danger']}
						onclick={() => choose(item.value)}>{@render content(item)}</a
					>
				{:else}
					<button
						type="button"
						role="menuitem"
						tabindex="-1"
						class={[item.danger && 'danger', item.off && 'is-off']}
						aria-disabled={item.off ? 'true' : undefined}
						aria-describedby={item.off && item.reason ? `${uid}-${item.value}` : undefined}
						onclick={() => choose(item.value)}>{@render content(item)}</button
					>
				{/if}
			{/each}
		</div>
	</div>
</div>
