<script lang="ts">
	// The head a product writes for a task in a sheet: its close, or its arrow in a section, the title with a detail under it, and the button
	// that sends its form, which is in the content of the sheet
	interface Props {
		title: string;
		detail?: string;
		/** The name of the close, or of the arrow with `back`. */
		close?: string;
		back?: boolean;
		onclose?: () => void;
		/** The name of the button that sends `form`. Without it there is none. */
		done?: string;
		form?: string;
		disabled?: boolean;
		busy?: boolean;
	}
	let { title, detail, close = 'Close', back = false, onclose, done, form, disabled = false, busy = false }: Props = $props();

	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const BACK = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
</script>

<div class="t-sheet-head">
	<button type="button" class="t-iconbtn" aria-label={close} aria-disabled={busy ? 'true' : undefined} onclick={() => !busy && onclose?.()}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={back ? BACK : CLOSE} /></svg></button>
	<div><h4>{title}</h4>{#if detail}<span>{detail}</span>{/if}</div>
	{#if done}
		<button type="submit" {form} class="t-iconbtn t-iconbtn--primary" aria-label={done} disabled={disabled || busy}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHECK} /></svg></button>
	{:else}<span></span>{/if}
</div>
