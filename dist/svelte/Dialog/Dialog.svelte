<script lang="ts">
	import '../shared/hold.js';
	import { untrack, type Snippet } from 'svelte';
	import Layer from '../Layer/Layer.svelte';
	import { deprecated } from '../shared/deprecated';
	import { focusable } from '../shared/focusable';
	import { keepPlace } from './keep-place';

	interface Props {
		open?: boolean;
		/** What a screen reader calls it. It is not drawn: the title a person sees goes in `header`. */
		label?: string;
		/** `alertdialog` for what has to be answered before going on: a screen reader tells it as an alert, with its content. */
		role?: 'dialog' | 'alertdialog';
		/** How wide it is, in px; never wider than the window less 24 at each side. */
		width?: number;
		/** Before Escape or a tap out of it closes it, with which of the two it was; `false` keeps it open. It does not hear what the product closes. */
		beforeclose?: (by: 'escape' | 'veil') => boolean | void;
		/** Over the content, in sight while it scrolls; in a low window it scrolls too. */
		header?: Snippet;
		/** What scrolls when it does not fit in the window; in a low window, the whole dialog. */
		children?: Snippet;
		/** Under the content, in sight while it scrolls; in a low window it scrolls too. */
		footer?: Snippet;
		/** What a question asks. */
		title?: string;
		/** Plain text, or a snippet when the message needs more than text. */
		message?: string | Snippet;
		confirmLabel?: string;
		/** Without it a question has one answer, at full width; Escape and the veil still cancel. */
		cancelLabel?: string;
		destructive?: boolean;
		/** The name of a question for a page without JavaScript: the button that asks says it in `popovertarget`. Only with `formaction`. */
		id?: string;
		/** Where confirming sends the fields of the form the question is written in, without checking them, also on a page without JavaScript; with `onconfirm`, a page with JavaScript calls it instead. */
		formaction?: string;
		formmethod?: 'get' | 'post';
		onconfirm?: () => void;
		oncancel?: () => void;
		/** @internal Only for Sheet, SidePanel and SheetDelete, whose questions are of Telar: the product that uses them is not told that the question form leaves. Not public API. */
		internalQuestion?: boolean;
	}

	/** A dialog has the zones of the product and a name, or it is a question with its answers. */
	type Kind = { children: Snippet; label: string; message?: undefined } | { children?: undefined; title: string; message: string | Snippet; confirmLabel: string };

	let {
		open = $bindable(false),
		label,
		role,
		width,
		beforeclose,
		header,
		children,
		footer,
		title,
		message,
		confirmLabel,
		cancelLabel,
		destructive = false,
		id,
		formaction,
		formmethod = 'post',
		onconfirm,
		oncancel,
		internalQuestion = false
	}: Props & Kind = $props();

	const uid = $props.id();

	$effect(() => {
		if (!children && !internalQuestion) deprecated({ component: 'Dialog', name: 'message', replacement: ['header', 'children', 'footer'], removedIn: '0.16.0' });
	});

	let plain = $state<HTMLElement>();
	let answer = $state<HTMLButtonElement>();
	let scripted = $state(false);
	let scrolls = $state(false);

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

	// A content that scrolls with nothing in it to reach is a stop itself, or the keyboard could not read the rest of it. Who is
	// reading it keeps the focus: it stops being one when the focus leaves.
	function reach(body: HTMLElement) {
		if (typeof ResizeObserver === 'undefined') return;
		const measure = () => {
			const over = body.scrollHeight > body.clientHeight || body.scrollWidth > body.clientWidth;
			scrolls = (over && focusable(body).length === 0) || (untrack(() => scrolls) && document.activeElement === body);
		};
		const sizes = new ResizeObserver(measure);
		const watch = () => {
			sizes.disconnect();
			for (const one of [body, ...body.children]) sizes.observe(one);
		};
		const changes = new MutationObserver(() => {
			watch();
			measure();
		});
		watch();
		measure();
		changes.observe(body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'hidden', 'inert', 'tabindex', 'aria-hidden', 'type', 'href', 'class', 'style', 'open'] });
		const left = () => queueMicrotask(measure);
		body.addEventListener('blur', left);
		return () => {
			sizes.disconnect();
			changes.disconnect();
			body.removeEventListener('blur', left);
		};
	}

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

{#if children}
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
			role={scrolls ? 'group' : undefined}
			aria-labelledby={scrolls ? `${uid}-panel` : undefined}
			tabindex={scrolls ? 0 : undefined}
			data-scrolls={scrolls ? '' : undefined}
			{@attach reach}
			{@attach keepPlace}
		>
			{@render children()}
		</div>
		{#if footer}<div class="t-dialog-foot">{@render footer()}</div>{/if}
	</Layer>
{:else}
	{#if formaction}
		<!-- Without JavaScript: the same box as a popover, whose answer sends the form it is written in -->
		<div bind:this={plain} popover id={id ?? `${uid}-plain`} class="t-dialog" role="alertdialog" aria-labelledby="{uid}-ptitle" aria-describedby="{uid}-pmessage" inert={scripted} onbeforetoggle={ask}>
			<!-- svelte-ignore a11y_autofocus, a11y_no_noninteractive_tabindex -->
			<h4 id="{uid}-ptitle" tabindex={destructive && !cancelLabel ? -1 : undefined} autofocus={destructive && !cancelLabel}>{title}</h4>
			{#if typeof message === 'string'}
				<p id="{uid}-pmessage">{message}</p>
			{:else if message}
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
		{:else if message}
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
{/if}
