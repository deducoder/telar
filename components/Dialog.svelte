<script lang="ts">
	import Layer from './Layer.svelte';

	interface Props {
		open?: boolean;
		title: string;
		message: string;
		confirmLabel: string;
		cancelLabel: string;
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
	<h4 id="{uid}-title">{title}</h4>
	<p id="{uid}-message">{message}</p>
	<button
		type="button"
		class="t-btn t-btn--block {destructive ? 't-btn--destructive' : 't-btn--primary'}"
		data-initial={destructive ? undefined : ''}
		onclick={confirm}>{confirmLabel}</button
	>
	<button
		type="button"
		class="t-btn t-btn--text"
		data-initial={destructive ? '' : undefined}
		onclick={() => {
			open = false;
			oncancel?.();
		}}>{cancelLabel}</button
	>
</Layer>
