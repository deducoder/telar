<script lang="ts">
	import '../shared/hold.js';
	import Dialog from '../Dialog/Dialog.svelte';
	import { deprecated } from '../shared/deprecated';

	interface Confirm {
		title: string;
		message: string;
		/** The answer that deletes: "Eliminar". */
		confirmLabel: string;
		/** "Cancelar" when the product passes none. */
		cancelLabel?: string;
	}

	interface Props {
		/** The action at the end of the sheet: "Eliminar", when the sheet already says what it deletes. */
		label: string;
		/** What a screen reader hears when `label` leaves out what is deleted: "Eliminar sección". */
		name?: string;
		confirm: Confirm;
		/** It cannot be deleted: the action is at half and does not answer. */
		disabled?: boolean;
		/** Why it cannot be deleted, under the action. */
		disabledReason?: string;
		/** Deletes; without it, the confirmation sends the fields of the sheet to `formaction`. One of the two is always given. */
		onconfirm?: () => void;
		/** Where the fields of the sheet go to delete, also on a page without JavaScript. */
		formaction?: string;
		formmethod?: 'get' | 'post';
	}

	let { label, name, confirm, disabled = false, disabledReason, onconfirm, formaction, formmethod = 'post' }: Props = $props();

	deprecated({ component: 'SheetDelete', name: 'SheetDelete', replacement: ['Sheet', 'Button', 'Dialog'], removedIn: '0.16.0' });

	const uid = $props.id();
	const cancelLabel = $derived(confirm.cancelLabel ?? 'Cancelar');
	let open = $state(false);
	let answer = $state<HTMLButtonElement>();

	/** With script the confirmation is the Dialog of Telar, with its veil, its focus and its motion; the popover is for a page without it. */
	function ask(event: MouseEvent) {
		event.preventDefault();
		open = true;
	}

	function remove() {
		if (onconfirm) return onconfirm();
		if (!formaction) return;
		// The same sending as without script: the answer of the popover sends the fields of the sheet to `formaction`.
		if (answer?.form) return answer.form.requestSubmit(answer);
		// A sheet without a check has no form: one of its own, gone once it is sent.
		const form = Object.assign(document.createElement('form'), { action: formaction, method: formmethod });
		document.body.append(form);
		form.submit();
		form.remove();
	}
</script>

<div class="t-sheet-delete">
	<button
		type="button"
		class="t-btn t-btn--text t-btn--danger t-btn--block"
		popovertarget={formaction ? `${uid}-confirm` : undefined}
		{disabled}
		aria-label={name}
		aria-describedby={disabled && disabledReason ? `${uid}-why` : undefined}
		onclick={ask}>{label}</button
	>
	{#if disabled && disabledReason}<span class="t-help" id="{uid}-why">{disabledReason}</span>{/if}
	{#if formaction}
		<!-- Without JavaScript: a popover with the box of the dialog, whose answer sends the form of the sheet -->
		<div popover id="{uid}-confirm" class="t-dialog" role="alertdialog" aria-labelledby="{uid}-ptitle" aria-describedby="{uid}-pmessage">
			<h4 id="{uid}-ptitle">{confirm.title}</h4>
			<p id="{uid}-pmessage">{confirm.message}</p>
			<div class="t-decide">
				<!-- svelte-ignore a11y_autofocus -->
				<button type="button" class="t-btn t-btn--secondary" popovertarget="{uid}-confirm" popovertargetaction="hide" autofocus>{cancelLabel}</button>
				<button bind:this={answer} type="submit" class="t-btn t-btn--destructive" {formaction} {formmethod} formnovalidate>{confirm.confirmLabel}</button>
			</div>
		</div>
	{/if}
</div>

<Dialog internalQuestion bind:open title={confirm.title} message={confirm.message} confirmLabel={confirm.confirmLabel} {cancelLabel} destructive onconfirm={remove} />
