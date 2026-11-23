<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Sheet from './Sheet.svelte';
	import { desk } from './desktop-state.svelte';

	interface Props {
		/** Whether the detail is open. Only a sheet needs it: on desktop the panel exists while the product renders it. */
		open?: boolean;
		title: string;
		/** The time of the detail, under the title. */
		time?: string;
		/** What the panel is for a screen reader. */
		label: string;
		optionsLabel: string;
		viewLabel: string;
		closeLabel: string;
		/** A badge with the state of the detail, between the head and the body. */
		status?: Snippet;
		/** The buttons at the bottom, in two columns. */
		actions?: Snippet;
		onoptions?: () => void;
		onview?: () => void;
		onclose?: () => void;
		children: Snippet;
	}

	const OPTIONS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const VIEW = 'M120-120v-320h80v184l504-504H520v-80h320v320h-80v-184L256-200h184v80H120Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	let { open = $bindable(true), title, time, label, optionsLabel, viewLabel, closeLabel, status, actions, onoptions, onview, onclose, children }: Props = $props();

	const wide = new MediaQuery('min-width: 1024px');

	// An open panel collapses the navigation; the navigation comes back when the panel goes.
	$effect(() => {
		if (!wide.current) return;
		untrack(() => desk.panels++);
		return () => untrack(() => desk.panels--);
	});
</script>

{#snippet optionsButton()}
	<button class="t-iconbtn t-iconbtn--plain" aria-label={optionsLabel} onclick={() => onoptions?.()}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPTIONS} /></svg>
	</button>
{/snippet}

{#if wide.current}
	<aside class="t-sidepanel" aria-label={label}>
		<div class="t-sidepanel-head">
			<div>
				<h2>{title}</h2>
				{#if time}<span>{time}</span>{/if}
			</div>
			{@render optionsButton()}
			<button class="t-iconbtn t-iconbtn--plain" aria-label={viewLabel} onclick={() => onview?.()}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={VIEW} /></svg>
			</button>
			<button class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} onclick={() => onclose?.()}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
			</button>
		</div>
		{#if status}{@render status()}{/if}
		<div class="t-sidepanel-body">{@render children()}</div>
		{#if actions}<div class="t-sidepanel-acts">{@render actions()}</div>{/if}
	</aside>
{:else}
	<Sheet bind:open {title} subtitle={time} {closeLabel} {onclose} headerEnd={optionsButton} action={actions}>
		{#if status}{@render status()}{/if}
		{@render children()}
	</Sheet>
{/if}
