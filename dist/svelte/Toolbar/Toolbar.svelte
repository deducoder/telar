<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface View {
		value: string;
		/** The name of the button for a screen reader: it has an icon and no text. */
		label: string;
		/** The path of the icon, from the iconography of the tokens. */
		icon: string;
	}

	interface Props {
		/** The placeholder and the name of the search. */
		searchLabel: string;
		search?: string;
		/** What the views control is for a screen reader. */
		viewsLabel?: string;
		/** The views the person switches between, like a list and a grid. Without them there is no control. */
		views?: View[];
		view?: string;
		/** The pills, in their own row under the search. */
		pills?: Snippet;
		onsearch?: (value: string) => void;
		onview?: (value: string) => void;
	}

	const SEARCH = 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';

	let { searchLabel, search = $bindable(''), viewsLabel, views, view = $bindable(), pills, onsearch, onview }: Props = $props();

	function choose(value: string) {
		if (value === view) return;
		view = value;
		onview?.(value);
	}
</script>

<div class="t-toolbar">
	<label class="t-affix">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SEARCH} /></svg>
		<input class="t-input" type="search" placeholder={searchLabel} aria-label={searchLabel} bind:value={search} oninput={() => onsearch?.(search)} />
	</label>
	{#if views}
		<span class="t-toolbar-end"></span>
		<div class="t-seg t-seg--icons" role="group" aria-label={viewsLabel}>
			{#each views as v (v.value)}
				<button type="button" aria-pressed={v.value === view} aria-label={v.label} onclick={() => choose(v.value)}>
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={v.icon} /></svg>
				</button>
			{/each}
		</div>
	{/if}
</div>
{#if pills}
	<div class="t-toolbar"><div class="t-toolbar-pills">{@render pills()}</div></div>
{/if}
