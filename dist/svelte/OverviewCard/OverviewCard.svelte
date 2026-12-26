<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import type { Snippet } from 'svelte';

	interface Figure {
		label: string;
		value: string;
	}

	interface Props {
		/** The name of the thing; a long one goes to two lines before the settings. */
		title: string;
		/** Its status, plain (`<Badge plain …>`), first in the detail line of the head. */
		status?: Snippet;
		/** The rule of the thing, after the status in the detail line. */
		rule?: string;
		/** How it is going: three figures, each with its label, under the head. A paused or finished thing keeps them. */
		figures?: Figure[];
		/** The line in place of the figures, such as when a scheduled thing starts. */
		note?: string;
		/** The name of the settings button for a screen reader. */
		settingsLabel?: string;
		/** The page of the settings of this thing: with it they are a link there, which opens without JavaScript too, in place of the button. */
		settingsHref?: string;
		/** Opens the settings of this thing: its only icon button, at the end of the head, also when the page shows one card alone. On the link of `settingsHref` it hears the click, and the link goes on to its page unless the click is cancelled (`event.preventDefault()`). */
		onsettings?: (event: MouseEvent) => void;
	}

	let { title, status, rule, figures, note, settingsLabel = 'Ajustes', settingsHref, onsettings }: Props = $props();

	deprecated({ component: 'OverviewCard', name: 'OverviewCard', replacement: ['Card', 'Figures'], removedIn: '0.16.0' });

	const TUNE = 'M440-120v-240h80v80h320v80H520v80h-80Zm-320-80v-80h240v80H120Zm160-160v-80H120v-80h160v-80h80v240h-80Zm160-80v-80h400v80H440Zm160-160v-240h80v80h160v80H680v80h-80Zm-480-80v-80h400v80H120Z';
</script>

<article class="t-card t-card--act t-card--overview">
	<div class="t-card-head">
		<div>
			<h4>{title}</h4>
			{#if status}<span>{@render status()}{#if rule}<span>· {rule}</span>{/if}</span>{:else if rule}<span>{rule}</span>{/if}
		</div>
		{#if settingsHref}
			<a class="t-iconbtn t-iconbtn--plain" href={settingsHref} aria-label={settingsLabel} onclick={onsettings}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={TUNE} /></svg></a>
		{:else if onsettings}
			<button class="t-iconbtn t-iconbtn--plain" type="button" aria-label={settingsLabel} onclick={onsettings}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={TUNE} /></svg></button>
		{/if}
	</div>
	{#if figures?.length}
		<dl class="t-figs">
			{#each figures as figure}<div><dt>{figure.label}</dt><dd>{figure.value}</dd></div>{/each}
		</dl>
	{:else if note}
		<p class="t-card-sum">{note}</p>
	{/if}
</article>
