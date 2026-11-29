<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { tick } from 'svelte';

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

	const GAP = 8;
	// A bar fixed to the bottom of the screen ends the room below the button just as the screen does.
	const BARS = '.t-tabbar,.t-sumbar-wrap,.t-fab-wrap';
	function floor(from: number) {
		let line = window.innerHeight;
		for (const bar of document.querySelectorAll(BARS)) {
			if (getComputedStyle(bar).position !== 'fixed') continue;
			const top = bar.getBoundingClientRect().top;
			if (top >= from && top < line) line = top;
		}
		return line;
	}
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

	function move(to: number) {
		const all = options();
		if (all.length) all[(to + all.length) % all.length].focus();
	}

	function onkeydown(event: KeyboardEvent) {
		const all = options();
		const current = all.indexOf(document.activeElement as HTMLElement);
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				return move(current + 1);
			case 'ArrowUp':
				event.preventDefault();
				return move(current < 0 ? -1 : current - 1);
			case 'Home':
				event.preventDefault();
				return move(0);
			case 'End':
				event.preventDefault();
				return move(-1);
			case 'Tab':
				event.preventDefault();
				return close();
			case 'Enter':
			case ' ':
				event.preventDefault();
				if (current < 0) return;
				if (items[current].href && !items[current].off) all[current].click();
				else choose(items[current].value);
				return;
		}
		if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
			const letter = event.key.toLowerCase();
			for (let step = 1; step <= items.length; step++) {
				const index = (current + step) % items.length;
				if (items[index].label.toLowerCase().startsWith(letter)) return move(index);
			}
		}
	}

	// Escape with the menu open, from its button or from inside it, closes only the menu: the layer under it never hears it.
	function onescape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		event.preventDefault();
		event.stopPropagation();
		close();
	}

	$effect(() => {
		if (!open || !panel || !button) return;
		const below = floor(button.getBoundingClientRect().bottom) - button.getBoundingClientRect().bottom - GAP;
		const above = button.getBoundingClientRect().top - GAP;
		const height = panel.getBoundingClientRect().height;
		up = height > below && above > below;
		// Aligned to the trigger's right edge; to its left edge when that would leave the screen.
		start = !center && button.getBoundingClientRect().right - panel.getBoundingClientRect().width < 0;
		options()[0]?.focus();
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
				open = !open;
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
			onclick={() => (open = !open)}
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
		class:is-closed={!open}
		inert={!open}
		style:width="max-content"
		style:left={center ? '50%' : start ? '0' : undefined}
		style:right={center || start ? undefined : '0'}
		style:transform={center ? 'translateX(-50%)' : undefined}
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
