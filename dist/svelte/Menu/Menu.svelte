<script lang="ts">
	import '../shared/hold.js';
	import Divider from '../Divider/Divider.svelte';
	import type { Snippet } from 'svelte';
	import { GAP, anchored } from '../shared/anchored.svelte';
	import { moveInMenu } from '../shared/menu';

	interface Item {
		value: string;
		label: string;
		danger?: boolean;
		separated?: boolean;
		/** Path data of a 960-unit icon, as in `t-ico`. */
		icon?: string;
		/** Whether it is the chosen one, in a menu that is one choice, as by what to sort. Every option of that choice says it. */
		checked?: boolean;
		/** Path data of what marks the chosen one at its end, a check when it is not given. */
		mark?: string;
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

	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';

	let { items, trigger, label, triggerClass = '', triggerHref, center = false, open = $bindable(false), onselect, triggerHold }: Props = $props();

	const uid = $props.id();
	let wrap = $state<HTMLElement>();
	let button = $state<HTMLElement>();
	let panel = $state<HTMLElement>();
	const place = anchored({
		get wrap() {
			return wrap;
		},
		get trigger() {
			return button;
		},
		get panel() {
			return panel;
		},
		get center() {
			return center;
		},
		over: 'cut',
		get open() {
			return open;
		},
		set open(next) {
			open = next;
		}
	});

	const options = () => (panel ? Array.from(panel.querySelectorAll<HTMLElement>('[role^="menuitem"]')) : []);

	function choose(value: string) {
		if (items.find((item) => item.value === value)?.off) return;
		place.close();
		onselect?.(value);
	}

	function onkeydown(event: KeyboardEvent) {
		const all = options();
		// The option it goes to may not be in sight until the page arrives
		if (/^(Arrow|Home|End|\S$)/.test(event.key)) place.arrive();
		if (moveInMenu(event, all)) return;
		const current = all.indexOf(document.activeElement as HTMLElement);
		switch (event.key) {
			case 'Tab':
				event.preventDefault();
				return place.close();
			case 'Enter':
			case ' ':
				event.preventDefault();
				if (current < 0) return;
				if (items[current].href && !items[current].off) all[current].click();
				else choose(items[current].value);
		}
	}

	$effect(() => {
		if (place.shown) options()[0]?.focus({ preventScroll: place.brought });
	});
</script>

{#snippet content(item: Item)}{#if item.icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={item.icon} /></svg>{/if}{#if item.off && item.reason}<span class="t-menu-two">{item.label}<small id="{uid}-{item.value}">{item.reason}</small></span>{:else}{item.label}{/if}{#if item.checked}<svg class="t-ico t-menu-mark" viewBox="0 -960 960 960" aria-hidden="true"><path d={item.mark ?? CHECK} /></svg>{/if}{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={wrap} style="position:relative;display:inline-block" onkeydown={place.onescape}>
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
				place.toggle();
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
			onclick={place.toggle}
		>
			{@render trigger()}
		</button>
	{/if}
	<!-- The menu stays in the page, folded into its trigger when it is closed, so it can open from there and go back to it. -->
	<div
		class="t-menu-wrap"
		class:t-menu-wrap--start={!place.lifted && place.left !== undefined}
		class:t-menu-wrap--up={place.up}
		class:t-menu-wrap--center={center && !place.lifted}
		class:is-closed={!place.shown}
		inert={!place.shown}
		style:width="max-content"
		style:left={place.left === undefined ? undefined : `${place.left}px`}
		style:top={place.lifted ? `${place.top}px` : place.up ? undefined : `calc(100% + ${GAP}px)`}
		style:bottom={place.up && !place.lifted ? `calc(100% + ${GAP}px)` : undefined}
	>
		<span class="t-menu-shadow"></span>
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div bind:this={panel} class="t-menu" role="menu" aria-label={label} {onkeydown}>
			<span class="t-menu-fill"></span>
			{#each items as item (item.value)}
				{#if item.separated}<Divider />{/if}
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
						role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
						aria-checked={item.checked}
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
