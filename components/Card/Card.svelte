<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { warnOnce } from '../shared/deprecated';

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
		/** One line at the bottom, for a card without actions. */
		help?: string;
		/** Its detail is open: a screen reader says it (`aria-current`). */
		current?: boolean;
		/** The whole card opens its detail; its buttons act without opening it. With `href` and `title` it is not called: the link does it. */
		onopen?: () => void;
	}

	let { title, detail, status, options, children, actions, href, help, current = false, onopen }: Props = $props();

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

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
<article class="t-card" class:t-card--open={linked} aria-current={current ? 'true' : undefined} tabindex={press ? 0 : undefined} onclick={press && tap} onkeydown={press && key}>
	{#if named || detail || status || options}
		<div class="t-card-head">
			<div>
				{#if named}<h4>{#if linked}<a {href}>{title}</a>{:else}{title}{/if}</h4>{/if}
				{#if status}<span>{@render status()}{#if detail}<span class="t-card-sub-sep"></span><span>{#each detail.split(/(\S+ ·)/) as part, at (at)}{#if at % 2}<span>{part}</span>{:else}{part}{/if}{/each}</span>{/if}</span>{:else if detail}<span>{detail}</span>{/if}
			</div>
			{#if options}{@render options()}{/if}
		</div>
	{/if}
	{#if children}<div class="t-card-body">{@render children()}</div>{/if}
	{#if buttons || help}
		<div class="t-card-foot">
			{#if buttons}{@render buttons()}{:else}<span class="t-help">{help}</span>{/if}
		</div>
	{/if}
</article>
