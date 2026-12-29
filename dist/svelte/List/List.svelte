<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { warnOnce } from '../shared/deprecated';
	import { holdRows } from '../shared/in-list';

	interface Props {
		/** Over the list, where its box starts. It also names it for a screen reader. */
		title?: string;
		/** What a screen reader calls it when it has no `title`. */
		label?: string;
		/** With no background of its own, for a list inside a sheet or a card. */
		plain?: boolean;
		/** Its rows: each one a `ListItem`, a `Switch`, or a `Popover` whose button is the whole row. */
		children?: Snippet;
	}

	let { title, label, plain = false, children }: Props = $props();

	const uid = $props.id();
	holdRows();
	$effect(() => {
		if (!title && !label) warnOnce('List', 'it needs `title`, or `label` when its title is not seen: without one of them a screen reader does not say what the list is.');
	});
</script>

<div class="t-list">
	{#if title}<h3 class="t-list-title" id="{uid}-title">{title}</h3>{/if}
	<!-- Safari does not say that a list with no marks is one, unless its role says it -->
	<!-- svelte-ignore a11y_no_redundant_roles -->
	<ul role="list" class={['t-list-rows', plain ? 't-list-rows--plain' : 't-group']} aria-labelledby={title ? `${uid}-title` : undefined} aria-label={title ? undefined : label}>{@render children?.()}</ul>
</div>
