<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { deprecated, warnOnce } from '../shared/deprecated';

	interface Props {
		/** What the card is about. With `href` it is the name of the link. */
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
		/** The page of its detail: the whole card is one link there, except its options. It takes no `actions`, and its content no controls. */
		href?: string;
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
		/** The card has the same height, 252, in a phone, a tablet and a desktop. Without it, only a card with `summary`, `total` or `totalLabel` and no content of its own has it. Deprecated: removed in v0.16.0. */
		fixed?: boolean;
		/** Its detail is open (`aria-current`). Only a card of a fixed height, which leaves in v0.16.0, draws the accent outline. */
		current?: boolean;
		/** The whole card opens its detail; its buttons act without opening it. With `href` and `title` it is not called: the link does it. */
		onopen?: () => void;
	}

	let { title, detail, status, options, children, actions, href, summary, totalLabel, totalHelp, total, time, end, help, fixed, current = false, onopen }: Props = $props();

	$effect(() => {
		if (fixed !== undefined) deprecated({ component: 'Card', name: 'fixed', removedIn: '0.16.0' });
		if (summary !== undefined) deprecated({ component: 'Card', name: 'summary', replacement: 'children', removedIn: '0.16.0' });
		if (total !== undefined) deprecated({ component: 'Card', name: 'total', replacement: 'children', removedIn: '0.16.0' });
		if (totalLabel !== undefined) deprecated({ component: 'Card', name: 'totalLabel', replacement: 'children', removedIn: '0.16.0' });
		if (totalHelp !== undefined) deprecated({ component: 'Card', name: 'totalHelp', replacement: 'children', removedIn: '0.16.0' });
		if (time !== undefined) deprecated({ component: 'Card', name: 'time', replacement: 'detail', removedIn: '0.16.0' });
		if (end !== undefined) deprecated({ component: 'Card', name: 'end', replacement: 'options', removedIn: '0.16.0' });
	});

	/** A title with nothing to read names nothing. */
	const named = $derived(Boolean(title?.trim()));
	/** The whole card is the link of its title. */
	const linked = $derived(href !== undefined && named);

	$effect(() => {
		if (href !== undefined && !named) warnOnce('Card', '`href` needs `title`, which names the link; without it there is no link.');
		if (linked && actions) warnOnce('Card', '`actions` are not drawn with `href`: a card opens its detail or has buttons. With buttons, take `href` out and put the detail in its `options`.');
	});

	const buttons = $derived(linked ? undefined : actions);
	const press = $derived(linked ? undefined : onopen);
	const line = $derived(detail ?? time);
	const corner = $derived(options ?? end);
	const totalled = $derived(total !== undefined || totalLabel !== undefined);
	/** A card with the props of before keeps the look of before. */
	const before = $derived(totalled || summary !== undefined);
	const headed = $derived(named || (before && title !== undefined));
	const tall = $derived(fixed ?? (before && !children));

	const inside = (event: Event) => (event.target as Element).closest('button, a, input, select, textarea') !== null;

	function tap(event: MouseEvent) {
		if (!inside(event)) press?.();
	}

	function key(event: KeyboardEvent) {
		if (event.target !== event.currentTarget) return;
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		press?.();
	}
</script>

<!-- What goes under the head. At a fixed height it goes inside `t-card-clip`, which cuts what does not fit in place of the card, so the menu of its options is seen whole -->
{#snippet under()}
	{#if summary !== undefined}<p class="t-card-sum">{summary}</p>{/if}
	{#if children}<div class="t-card-body">{@render children()}</div>{/if}
	{#if totalled}
		<div class="t-total">
			<div><span>{totalLabel}</span>{#if totalHelp}<small>{totalHelp}</small>{/if}</div>
			<span>{total}</span>
		</div>
	{/if}
	{#if buttons || help || before}
		<div class="t-card-foot">
			{#if buttons}{@render buttons()}{:else if help}<span class="t-help">{help}</span>{/if}
		</div>
	{/if}
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
<article class="t-card" class:t-card--open={linked} class:t-card--act={before} class:t-card--fixed={tall} aria-current={current ? 'true' : undefined} tabindex={press ? 0 : undefined} onclick={press && tap} onkeydown={press && key}>
	{#if headed || line || status || corner}
		<div class="t-card-head">
			<div>
				{#if headed}<h4>{#if linked}<a {href}>{title}</a>{:else}{title}{/if}</h4>{/if}
				{#if status}<span>{@render status()}{#if line}<span class="t-card-sub-sep"></span><span>{#each line.split(/(\S+ ·)/) as part, at (at)}{#if at % 2}<span>{part}</span>{:else}{part}{/if}{/each}</span>{/if}</span>{:else if line}<span>{line}</span>{/if}
			</div>
			{#if corner}{@render corner()}{/if}
		</div>
	{/if}
	{#if tall}<div class="t-card-clip">{@render under()}</div>{:else}{@render under()}{/if}
</article>
