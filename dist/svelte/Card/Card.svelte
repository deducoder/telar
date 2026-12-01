<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		time?: string;
		/** One line with what the card holds; a longer one ends in an ellipsis. */
		summary: string;
		totalLabel: string;
		/** The help under the total's label. */
		totalHelp?: string;
		total: string;
		/** The status of the card, plain (`<Badge plain …>`), in the detail line of the head, before the time: the title keeps the whole width. */
		status?: Snippet;
		/** At the end of the head: the options button (or, if the status goes there, a badge). */
		end?: Snippet;
		/** The buttons at the bottom. Without them the card shows `help`. */
		actions?: Snippet;
		help?: string;
		/** The card has the same height, 252, in a phone, a tablet and a desktop. */
		fixed?: boolean;
		/** Its detail is open: the card carries the accent outline. */
		current?: boolean;
		/** The whole card opens its detail; its buttons act without opening it. */
		onopen?: () => void;
	}

	let { title, time, summary, totalLabel, totalHelp, total, status, end, actions, help, fixed = true, current = false, onopen }: Props = $props();

	const inside = (event: Event) => (event.target as Element).closest('button, a, input, select, textarea') !== null;

	function tap(event: MouseEvent) {
		if (!inside(event)) onopen?.();
	}

	function press(event: KeyboardEvent) {
		if (event.target !== event.currentTarget) return;
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		onopen?.();
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
<article class="t-card t-card--act" class:t-card--fixed={fixed} aria-current={current ? 'true' : undefined} tabindex="0" onclick={tap} onkeydown={press}>
	<div class="t-card-head">
		<div>
			<h4>{title}</h4>
			{#if status}<span>{@render status()}{#if time}<span>· {time}</span>{/if}</span>{:else if time}<span>{time}</span>{/if}
		</div>
		{#if end}{@render end()}{/if}
	</div>
	<p class="t-card-sum">{summary}</p>
	<div class="t-total">
		<div><span>{totalLabel}</span>{#if totalHelp}<small>{totalHelp}</small>{/if}</div>
		<span>{total}</span>
	</div>
	<div class="t-card-foot">
		{#if actions}{@render actions()}{:else if help}<span class="t-help">{help}</span>{/if}
	</div>
</article>
