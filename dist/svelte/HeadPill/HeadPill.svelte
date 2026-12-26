<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import ActionSheet from '../ActionSheet/ActionSheet.svelte';
	import { deprecated } from '../shared/deprecated';

	interface Action {
		/** The accessible name of the action: «Más opciones». */
		label: string;
		/** Path data (`d`) of its icon, in the Material viewBox `0 -960 960 960`. */
		icon: string;
		/** Leads to another page: a link (`<a>`), which works without JavaScript. */
		href?: string;
		/** Acts here: the action of the button. */
		onclick?: () => void;
		/** Opens a menu of options here, a sheet on a phone: the ⋮ of the page, or a button that creates one of several things. */
		menu?: {
			/** The title of the sheet of options. */
			title: string;
			closeLabel: string;
			actions: { value: string; label: string; icon?: string; danger?: boolean; off?: boolean; reason?: string }[];
			onselect?: (value: string) => void;
		};
		/** It cannot be used now: it is a disabled button, also when it has `href`. */
		disabled?: boolean;
	}

	interface Props {
		/** The accessible name of the group: «Acciones de la página». */
		label: string;
		/** The icon buttons of the product, two or more, from left to right. What each one opens is the product's too. */
		children?: Snippet;
		/** The same buttons as a list, which leaves in v0.16.0. */
		actions?: Action[];
	}

	/** The pill has the buttons of the product or the list, never both. */
	type Kind = { children: Snippet; actions?: undefined } | { actions: Action[]; children?: undefined };

	let { label, children, actions }: Props & Kind = $props();
	const look = 't-iconbtn t-iconbtn--plain';

	$effect(() => {
		if (!children) deprecated({ component: 'HeadPill', name: 'actions', replacement: 'children', removedIn: '0.16.0' });
	});
</script>

{#snippet glyph(d: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}

<div class="t-headpill" role="group" aria-label={label}>
	{#if children}
		{@render children()}
	{:else}
		{#each actions ?? [] as action}
			{#if action.menu && !action.disabled}
				<ActionSheet internalUse actions={action.menu.actions} title={action.menu.title} closeLabel={action.menu.closeLabel} label={action.label} triggerClass={look} onselect={action.menu.onselect}>
					{#snippet trigger()}{@render glyph(action.icon)}{/snippet}
				</ActionSheet>
			{:else if action.href && !action.disabled}
				<a class={look} href={action.href} aria-label={action.label} onclick={() => action.onclick?.()}>{@render glyph(action.icon)}</a>
			{:else}
				<button type="button" class={look} aria-label={action.label} disabled={action.disabled} onclick={() => action.onclick?.()}>{@render glyph(action.icon)}</button>
			{/if}
		{/each}
	{/if}
</div>
