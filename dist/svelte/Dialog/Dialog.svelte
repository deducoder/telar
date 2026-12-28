<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import Layer from '../Layer/Layer.svelte';
	import { reach } from '../shared/reach.svelte';
	import { keepPlace } from '../shared/keep-place';

	interface Props {
		open?: boolean;
		/** What a screen reader calls it. It is not drawn: the title a person sees goes in `header`. */
		label: string;
		/** `alertdialog` for what has to be answered before going on: a screen reader tells it as an alert, with its content. */
		role?: 'dialog' | 'alertdialog';
		/** How wide it is, in px; never wider than the window less 24 at each side. */
		width?: number;
		/** Before Escape or a tap out of it closes it, with which of the two it was; `false` keeps it open. It does not hear what the product closes. */
		beforeclose?: (by: 'escape' | 'veil') => boolean | void;
		/** Over the content, in sight while it scrolls; in a low window it scrolls too. */
		header?: Snippet;
		/** What scrolls when it does not fit in the window; in a low window, the whole dialog. */
		children: Snippet;
		/** Under the content, in sight while it scrolls; in a low window it scrolls too. */
		footer?: Snippet;
	}

	let { open = $bindable(false), label, role, width, beforeclose, header, children, footer }: Props = $props();

	const uid = $props.id();
	const content = reach();
</script>

<Layer
	bind:open
	{role}
	id="{uid}-panel"
	class="t-dialog t-dialog--zones"
	style={width === undefined ? undefined : `max-width:${width}px`}
	motion="panel"
	{label}
	describedby={role === 'alertdialog' ? `${uid}-content` : undefined}
	beforeclose={(by) => beforeclose?.(by) !== false}
>
	{#if header}<div class="t-dialog-head">{@render header()}</div>{/if}
	<!-- Named by the dialog and not with a label of its own, which would take the place of what an alert says -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		id="{uid}-content"
		class="t-dialog-body"
		role={content.scrolls ? 'group' : undefined}
		aria-labelledby={content.scrolls ? `${uid}-panel` : undefined}
		tabindex={content.scrolls ? 0 : undefined}
		data-scrolls={content.scrolls ? '' : undefined}
		{@attach content.attach}
		{@attach keepPlace}
	>
		{@render children()}
	</div>
	{#if footer}<div class="t-dialog-foot">{@render footer()}</div>{/if}
</Layer>
