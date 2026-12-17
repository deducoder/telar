<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import Layer from '../Layer/Layer.svelte';

	interface Props {
		open?: boolean;
		title: string;
		/** Plain text, or a snippet when the message needs more than text. */
		message: string | Snippet;
		confirmLabel: string;
		/** Without it the dialog has one answer, at full width; Escape and the veil still cancel. */
		cancelLabel?: string;
		destructive?: boolean;
		onconfirm?: () => void;
		oncancel?: () => void;
	}

	let {
		open = $bindable(false),
		title,
		message,
		confirmLabel,
		cancelLabel,
		destructive = false,
		onconfirm,
		oncancel
	}: Props = $props();

	const uid = $props.id();

	function confirm() {
		open = false;
		onconfirm?.();
	}
</script>

<Layer
	bind:open
	role="alertdialog"
	class="t-dialog"
	motion="panel"
	labelledby="{uid}-title"
	describedby="{uid}-message"
	onclose={oncancel}
>
	<!-- A destructive answer never takes the first focus: alone, the focus starts on the question -->
	<h4 id="{uid}-title" tabindex={destructive && !cancelLabel ? -1 : undefined} data-initial={destructive && !cancelLabel ? '' : undefined}>{title}</h4>
	{#if typeof message === 'string'}
		<p id="{uid}-message">{message}</p>
	{:else}
		<div id="{uid}-message" style="display:contents">{@render message()}</div>
	{/if}
	<!-- The two answers weigh the same: the decision pair, the other one first and the one that confirms last -->
	<div class="t-decide">
		{#if cancelLabel}
			<button
				type="button"
				class="t-btn t-btn--secondary"
				data-initial={destructive ? '' : undefined}
				onclick={() => {
					open = false;
					oncancel?.();
				}}>{cancelLabel}</button
			>
		{/if}
		<button
			type="button"
			class="t-btn {destructive ? 't-btn--destructive' : 't-btn--primary'}"
			data-initial={destructive ? undefined : ''}
			onclick={confirm}>{confirmLabel}</button
		>
	</div>
</Layer>
