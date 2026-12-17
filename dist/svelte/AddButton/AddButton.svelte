<script lang="ts">
	import '../shared/hold.js';
	import type { MouseEventHandler } from 'svelte/elements';

	interface Props {
		/** What it adds, as the product says it: «Agregar elemento». */
		label: string;
		/** What a screen reader hears when `label` leaves out what is added because its place says it: «Agregar elemento» for «Agregar». */
		name?: string;
		/** Leads to add on another screen: a link (`<a>`), which works without JavaScript. */
		href?: string;
		/** Adds here: the action of the button. */
		onclick?: MouseEventHandler<HTMLButtonElement>;
		/** Nothing more can be added, for example when a list reaches its most rows: it is a disabled button, also when it has `href`. */
		disabled?: boolean;
	}

	let { label, name, href, onclick, disabled = false }: Props = $props();
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const look = 't-btn t-btn--text t-btn--small t-btn--icon';
</script>

{#snippet plus()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>{/snippet}

<div class="t-add">
	{#if href && !disabled}
		<a class={look} {href} aria-label={name}>{@render plus()}{label}</a>
	{:else}
		<button type="button" class={look} {disabled} {onclick} aria-label={name}>{@render plus()}{label}</button>
	{/if}
</div>
