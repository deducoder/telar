<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { deprecated } from '../shared/deprecated';

	interface Props {
		title?: string;
		/** One line under the title: a date, a place, what is missing. */
		detail?: string;
		/** The status of the card, plain (`<Badge plain …>`), before the detail in its line: the title keeps the whole width. */
		status?: Snippet;
		/** The options button, at the end of the head. */
		options?: Snippet;
		/** The content of the card, under its head. */
		children?: Snippet;
		/** The buttons at the bottom, loose: one takes the whole width, and two share it. */
		actions?: Snippet;
		/** One line with what the card holds; a longer one ends in an ellipsis. Deprecated: it goes in the content. */
		summary?: string;
		/** Deprecated: the total goes in the content. */
		totalLabel?: string;
		/** The help under the total's label. Deprecated, as the total. */
		totalHelp?: string;
		/** Deprecated: the total goes in the content. */
		total?: string;
		/** The old name of `detail`. */
		time?: string;
		/** The old name of `options`. */
		end?: Snippet;
		/** One line at the bottom, for a card without actions. */
		help?: string;
		/** The card has the same height, 252, in a phone, a tablet and a desktop. Without it, only a card with `summary`, `total` or `totalLabel` and no content of its own has it. */
		fixed?: boolean;
		/** Its detail is open: the card of a fixed height carries the accent outline. */
		current?: boolean;
		/** The whole card opens its detail; its buttons act without opening it. */
		onopen?: () => void;
	}

	let { title, detail, status, options, children, actions, summary, totalLabel, totalHelp, total, time, end, help, fixed, current = false, onopen }: Props = $props();

	$effect(() => {
		if (summary !== undefined) deprecated({ component: 'Card', name: 'summary', replacement: 'children', removedIn: '0.16.0' });
		if (total !== undefined) deprecated({ component: 'Card', name: 'total', replacement: 'children', removedIn: '0.16.0' });
		if (totalLabel !== undefined) deprecated({ component: 'Card', name: 'totalLabel', replacement: 'children', removedIn: '0.16.0' });
		if (totalHelp !== undefined) deprecated({ component: 'Card', name: 'totalHelp', replacement: 'children', removedIn: '0.16.0' });
		if (time !== undefined) deprecated({ component: 'Card', name: 'time', replacement: 'detail', removedIn: '0.16.0' });
		if (end !== undefined) deprecated({ component: 'Card', name: 'end', replacement: 'options', removedIn: '0.16.0' });
	});

	const line = $derived(detail ?? time);
	const corner = $derived(options ?? end);
	const totalled = $derived(total !== undefined || totalLabel !== undefined);
	/** A card with the props of before keeps the look of before. */
	const before = $derived(totalled || summary !== undefined);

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
<article class="t-card" class:t-card--act={before} class:t-card--fixed={fixed ?? (before && !children)} aria-current={current ? 'true' : undefined} tabindex={onopen ? 0 : undefined} onclick={onopen && tap} onkeydown={onopen && press}>
	{#if title || line || status || corner}
		<div class="t-card-head">
			<div>
				{#if title}<h4>{title}</h4>{/if}
				{#if status}<span>{@render status()}{#if line}<span>· {line}</span>{/if}</span>{:else if line}<span>{line}</span>{/if}
			</div>
			{#if corner}{@render corner()}{/if}
		</div>
	{/if}
	{#if summary !== undefined}<p class="t-card-sum">{summary}</p>{/if}
	{#if children}<div class="t-card-body">{@render children()}</div>{/if}
	{#if totalled}
		<div class="t-total">
			<div><span>{totalLabel}</span>{#if totalHelp}<small>{totalHelp}</small>{/if}</div>
			<span>{total}</span>
		</div>
	{/if}
	{#if actions || help || before}
		<div class="t-card-foot">
			{#if actions}{@render actions()}{:else if help}<span class="t-help">{help}</span>{/if}
		</div>
	{/if}
</article>
