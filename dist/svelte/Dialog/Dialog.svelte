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
		/** The name of its confirmation for a page without JavaScript: the button that asks says it in `popovertarget`. Only with `formaction`. */
		id?: string;
		/** Where confirming sends the fields of the form it is written in, without checking them, also on a page without JavaScript. With `onconfirm`, a page with JavaScript calls it instead. */
		formaction?: string;
		formmethod?: 'get' | 'post';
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
		id,
		formaction,
		formmethod = 'post',
		onconfirm,
		oncancel
	}: Props = $props();

	const uid = $props.id();
	let plain = $state<HTMLElement>();
	let answer = $state<HTMLButtonElement>();
	let scripted = $state(false);

	// With script the popover only hears the button that asks and carries the answer that sends: its place is taken by the layer,
	// with its veil, its focus and its motion. Inert, so Tab does not count its hidden buttons in the sheet around it.
	$effect(() => {
		if (!plain) return;
		// Asked before the script arrived: the question goes on in the layer.
		if (plain.hidePopover && plain.matches(':popover-open')) {
			plain.hidePopover();
			open = true;
		}
		scripted = true;
	});

	function ask(event: ToggleEvent) {
		if (event.newState !== 'open') return;
		event.preventDefault();
		open = true;
	}

	function confirm() {
		open = false;
		if (onconfirm || !formaction) return onconfirm?.();
		// The same sending as without script: the answer of the popover sends the fields of its form to `formaction`.
		if (answer?.form) return answer.form.requestSubmit(answer);
		// A sheet without a check has no form: one of its own, gone once it is sent.
		const form = Object.assign(document.createElement('form'), { action: formaction, method: formmethod });
		document.body.append(form);
		form.submit();
		form.remove();
	}
</script>

{#if formaction}
	<!-- Without JavaScript: the same box as a popover, whose answer sends the form it is written in -->
	<div bind:this={plain} popover id={id ?? `${uid}-plain`} class="t-dialog" role="alertdialog" aria-labelledby="{uid}-ptitle" aria-describedby="{uid}-pmessage" inert={scripted} onbeforetoggle={ask}>
		<!-- svelte-ignore a11y_autofocus, a11y_no_noninteractive_tabindex -->
		<h4 id="{uid}-ptitle" tabindex={destructive && !cancelLabel ? -1 : undefined} autofocus={destructive && !cancelLabel}>{title}</h4>
		{#if typeof message === 'string'}
			<p id="{uid}-pmessage">{message}</p>
		{:else}
			<div id="{uid}-pmessage" style="display:contents">{@render message()}</div>
		{/if}
		<div class="t-decide">
			{#if cancelLabel}
				<!-- svelte-ignore a11y_autofocus -->
				<button type="button" class="t-btn t-btn--secondary" popovertarget={id ?? `${uid}-plain`} popovertargetaction="hide" autofocus={destructive}>{cancelLabel}</button>
			{/if}
			<!-- svelte-ignore a11y_autofocus -->
			<button bind:this={answer} type="submit" class="t-btn {destructive ? 't-btn--destructive' : 't-btn--primary'}" {formaction} {formmethod} formnovalidate autofocus={!destructive}>{confirmLabel}</button>
		</div>
	</div>
{/if}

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
