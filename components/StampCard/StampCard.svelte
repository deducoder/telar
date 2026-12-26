<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import { getContext, type Snippet } from 'svelte';

	interface Props {
		title: string;
		/** The progress line under the title, like "4 of 10 · 6 to go". */
		progress?: string;
		/** The card is on hold: the progress line says so in the text color. */
		paused?: boolean;
		/** `total` includes the last stamp, which is the gift. `label` is what screen readers hear for the whole group. */
		stamps?: { total: number; earned: number; label: string };
		/** The logo of the business, over the title in a circle it fills. `alt` names the business for a screen reader. */
		logo?: { src: string; alt: string };
		/** What goes under the stamps, inside the same box. */
		children?: Snippet;
	}

	let { title, progress, paused = false, stamps, logo, children }: Props = $props();

	// Not inside CodeDisplay, which warns of itself
	if (!getContext('telar:in-code-display')) deprecated({ component: 'StampCard', name: 'StampCard', removedIn: '0.16.0' });

	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const GIFT = 'M160-280v80h640v-80H160Zm0-440h88q-5-9-6.5-19t-1.5-21q0-50 35-85t85-35q30 0 55.5 15.5T460-826l20 26 20-26q18-24 44-39t56-15q50 0 85 35t35 85q0 11-1.5 21t-6.5 19h88q33 0 56.5 23.5T880-640v440q0 33-23.5 56.5T800-120H160q-33 0-56.5-23.5T80-200v-440q0-33 23.5-56.5T160-720Zm0 320h640v-240H596l84 114-64 46-136-184-136 184-64-46 82-114H160v240Zm200-320q17 0 28.5-11.5T400-760q0-17-11.5-28.5T360-800q-17 0-28.5 11.5T320-760q0 17 11.5 28.5T360-720Zm240 0q17 0 28.5-11.5T640-760q0-17-11.5-28.5T600-800q-17 0-28.5 11.5T560-760q0 17 11.5 28.5T600-720Z';
</script>

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<div class={paused ? 't-code t-code--card is-paused' : 't-code t-code--card'}>
	<div class="t-code-head">
		{#if logo}<img class="t-code-logo t-img" src={logo.src} alt={logo.alt} />{/if}
		<h3>{title}</h3>
		{#if progress}<p>{progress}</p>{/if}
	</div>
	{#if stamps}
		<div class="t-stamps" role="img" aria-label={stamps.label}>
			{#each Array.from({ length: stamps.total }, (_, i) => i) as i (i)}
				{@const gift = i === stamps.total - 1}
				<span class={['t-stamp', gift && 't-stamp--gift', i < stamps.earned && 'is-on']}>
					{#if gift}{@render icon(GIFT)}{:else if i < stamps.earned}{@render icon(CHECK)}{:else}{i + 1}{/if}
				</span>
			{/each}
		</div>
	{/if}
	{@render children?.()}
</div>
