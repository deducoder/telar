<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import Layer from '../Layer/Layer.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { focusable } from '../shared/focusable';
	import { firstWrong, onTry, rejectedField } from '../shared/form';

	interface Props {
		open?: boolean;
		/** What the dialog asks or what its task is: its name for a screen reader, also with a `header` that takes its place. */
		title: string;
		/** The content of a task: with it the dialog no longer asks, and `message` and its answers are not drawn. It is what scrolls. */
		children?: Snippet;
		/** The head of a task, in place of its title. `close` closes the dialog as its close button does. */
		header?: Snippet<[{ close: () => void }]>;
		/** The foot of a task, always in sight: the decisions of the task, in the order of the product; with the close button, none that only closes. In a line at the right, or all in a column when they do not fit. `close` closes the dialog as its close button does. */
		footer?: Snippet<[{ close: () => void }]>;
		/** How wide it is, in px, with `children`; never wider than the window less 24 at each side. Without it, as wide as a question. */
		width?: number;
		/** With `children`, before Escape or a tap out of it closes it, with which of the two it was; `false` keeps it open. It does not hear what the product closes. */
		beforeclose?: (by: 'escape' | 'veil') => boolean | void;
		/** The name of the close button at the end of the head of a task; without it there is none. */
		closeLabel?: string;
		/** The task was closed by the person: with its close button, `close`, Escape or a tap out of it. */
		onclose?: () => void;
		/** Sending the fields of a task. With it, or with `formaction`, the task is one form, and the button that sends it is of `type="submit"`. The dialog cancels the native submit and calls it, except for a button with its own `formaction`, which submits natively. The product closes the dialog. */
		onsubmit?: (event: SubmitEvent) => void;
		/** The task is saving: it does not close or send again until it ends. */
		busy?: boolean;
		/** Plain text, or a snippet when the message needs more than text. */
		message?: string | Snippet;
		confirmLabel?: string;
		/** Without it the dialog has one answer, at full width; Escape and the veil still cancel. */
		cancelLabel?: string;
		destructive?: boolean;
		/** The name of its confirmation for a page without JavaScript: the button that asks says it in `popovertarget`. Only with `formaction`. */
		id?: string;
		/** In a question, where confirming sends the fields of the form it is written in, without checking them, also on a page without JavaScript; with `onconfirm`, a page with JavaScript calls it instead. In a task, where its own form goes, once its fields are checked; with `onsubmit`, only without JavaScript. */
		formaction?: string;
		formmethod?: 'get' | 'post';
		onconfirm?: () => void;
		oncancel?: () => void;
	}

	/** A dialog holds a task or asks a question, which needs what it says and its answer. */
	type Kind = { children: Snippet; message?: undefined; confirmLabel?: undefined } | { children?: undefined; message: string | Snippet; confirmLabel: string };

	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	// What a person writes or chooses in, also the button that takes the place of a field of the browser (a day)
	const FIELD = 'input:not([type="hidden"], [type="button"], [type="submit"], [type="reset"], [type="image"]), select, textarea, button.t-input, [contenteditable]:not([contenteditable="false"])';

	let {
		open = $bindable(false),
		title,
		children,
		header,
		footer,
		width,
		beforeclose,
		closeLabel,
		onclose,
		onsubmit,
		busy = false,
		message,
		confirmLabel,
		cancelLabel,
		destructive = false,
		id,
		formaction,
		formmethod = 'post',
		onconfirm,
		oncancel
	}: Props & Kind = $props();

	const uid = $props.id();
	let plain = $state<HTMLElement>();
	let answer = $state<HTMLButtonElement>();
	let scripted = $state(false);
	let heading = $state<HTMLElement>();
	let body = $state<HTMLElement>();
	let form = $state<HTMLFormElement>();

	$effect(() => {
		if (!children && (message === undefined || confirmLabel === undefined)) warnOnce('Dialog', 'it needs `children`, for a task, or `message` and `confirmLabel`, for a question.');
	});

	function close() {
		if (busy) return;
		open = false;
		onclose?.();
	}

	let head = $state<HTMLElement>();
	/** The buttons of the foot go in a line or, when they do not fit, all in a column: CSS alone would leave some in the line. It runs before the first paint. */
	function arrange(foot: HTMLElement) {
		const STACK = 't-dialog-foot--stack';
		const measure = () => {
			// Measured in a line, at the same height, so the content does not move meanwhile
			foot.style.height = `${foot.offsetHeight}px`;
			foot.classList.remove(STACK);
			const seen = ([...foot.children] as HTMLElement[]).filter((one) => one.offsetParent && !['fixed', 'absolute'].includes(getComputedStyle(one).position));
			const down = seen.some((one) => one.offsetTop >= seen[0].offsetTop + seen[0].offsetHeight);
			foot.classList.toggle(STACK, down);
			foot.style.height = '';
		};
		measure();
		// The head is as wide as the foot and does not change with what is decided here, as the foot does
		const width = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
		if (head) width?.observe(head);
		const names = new MutationObserver(measure);
		names.observe(foot, { childList: true, subtree: true, characterData: true });
		document.fonts?.addEventListener('loadingdone', measure);
		return () => {
			width?.disconnect();
			names.disconnect();
			document.fonts?.removeEventListener('loadingdone', measure);
		};
	}

	function send(event: SubmitEvent) {
		// While it saves nothing else is sent
		if (busy) return event.preventDefault();
		// A button with its own address goes there: onsubmit is of the one that saves
		if (!onsubmit || event.submitter?.hasAttribute('formaction')) return;
		event.preventDefault();
		onsubmit(event);
		look();
	}

	/** Enter in a field clicks the first submit button of its form, which could be the one that deletes, in the foot or in a question of the content. This one, before them all, gives the click to the button that saves; with none that can be used, nothing is sent. */
	function enter(event: MouseEvent) {
		event.preventDefault();
		const own = event.currentTarget;
		const saves = [...(form?.elements ?? [])].find((one) => one !== own && (one as HTMLButtonElement).type === 'submit' && !one.hasAttribute('formaction') && !one.closest('[popover]'));
		if (saves && saves.getAttribute('aria-disabled') !== 'true') (saves as HTMLButtonElement).click();
	}

	/** Safari leaves a field that takes the focus cut by the edge of the content: one that is not whole in sight goes to the middle, with its label and its error. */
	function show(field: Element) {
		if (!body) return;
		const [at, seen] = [field.getBoundingClientRect(), body.getBoundingClientRect()];
		if (at.top < seen.top || at.bottom > seen.bottom) field.scrollIntoView({ block: 'center' });
	}

	/** The browser refuses to send: the first field it finds wrong comes in sight before it takes the focus, so the bubble of the browser is drawn beside it. */
	function refused(event: Event) {
		if (tries?.now() && firstWrong(event.target as HTMLInputElement)) show(event.target as Element);
	}
	let sender = $state<HTMLButtonElement>();
	let tries: ReturnType<typeof onTry> | undefined;
	$effect(() => {
		if (!sender) return;
		const mine = (tries = onTry(sender, () => {}));
		return () => mine.stop();
	});

	/** The product marks what is wrong after it hears the submit, or once the wait ends: a frame later the first field with an error takes the focus. */
	let frame = 0;
	function look() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			const field = open && !busy ? rejectedField(form) : undefined;
			if (!field) return;
			field.focus({ preventScroll: true });
			show(field);
		});
	}
	let saving = false;
	$effect(() => {
		if (saving && !busy) look();
		saving = busy;
	});
	$effect(() => () => cancelAnimationFrame(frame));

	/** Where a task starts: the field with an error of a page the server sent back, its first field, or what says what it is. */
	function first(): HTMLElement | undefined {
		const field = rejectedField(form) ?? (body && focusable(body).find((one) => one.matches(FIELD)));
		// The layer gives the focus without scrolling
		if (field) {
			show(field);
			return field;
		}
		if (heading) heading.tabIndex = -1;
		return heading ?? body?.closest<HTMLElement>('[role="dialog"]') ?? undefined;
	}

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

{#snippet zones()}
	<div bind:this={head} class="t-dialog-head">
		<div>{#if header}{@render header({ close })}{:else}<h4 bind:this={heading} id="{uid}-title">{title}</h4>{/if}</div>
		{#if closeLabel}
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} aria-disabled={busy ? 'true' : undefined} onclick={close}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
			</button>
		{/if}
	</div>
	<div bind:this={body} class="t-dialog-body">{@render children?.()}</div>
	{#if footer}<div class="t-dialog-foot" {@attach arrange}>{@render footer({ close })}</div>{/if}
{/snippet}

{#if children}
	<Layer bind:open class="t-dialog t-dialog--zones" style={width === undefined ? undefined : `max-width:${width}px`} motion="panel" label={header ? title : undefined} labelledby={header ? undefined : `${uid}-title`} initial={first} beforeclose={(by) => !busy && beforeclose?.(by) !== false} {onclose}>
		{#if onsubmit || formaction}
			<!-- The whole task is the form, so a button of its head or its foot sends it; it adds no box of its own -->
			<form bind:this={form} style="display:contents" action={formaction} method={formmethod} enctype={formmethod === 'post' ? 'multipart/form-data' : undefined} onsubmit={send} oninvalidcapture={refused}>
				<button bind:this={sender} type="submit" class="t-vh" tabindex="-1" aria-hidden="true" onclick={enter}></button>
				{@render zones()}
			</form>
		{:else}
			{@render zones()}
		{/if}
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
