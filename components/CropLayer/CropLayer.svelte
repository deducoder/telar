<script module lang="ts">
	/** What the layer says, in the words of the product. */
	export interface CropTexts {
		title: string;
		doneLabel: string;
		closeLabel: string;
		frameLabel: string;
		zoomInLabel: string;
		zoomOutLabel: string;
	}
</script>

<script lang="ts">
	import '../shared/hold.js';
	import Button from '../Button/Button.svelte';
	import Dialog from '../Dialog/Dialog.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import CropFrame from '../CropFrame/CropFrame.svelte';
	import { inSheet } from '../shared/in-sheet';

	interface Props {
		/** The image the person chose. */
		file: File;
		texts: CropTexts;
		/** The most the framed file weighs. */
		maxBytes?: number;
		/** The person confirmed: what was inside the circle, as a square file. */
		onframe: (file: File) => void;
		/** It cannot be framed: the browser does not draw it, or it weighs more than `maxBytes` even at its smallest. */
		onunfit: () => void;
		/** It closed, however it did, after either of the two. */
		onclose: () => void;
	}

	let { file, texts, maxBytes = Infinity, onframe, onunfit, onclose }: Props = $props();

	const BACK = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	/** In a sheet, the frame is one more section of it. */
	const within = inSheet();
	/** Framed in a dialog and not in a sheet. Decided when it opens: a phone that turns would lose the photo as it was framed. */
	const wide = !!window.matchMedia?.('(min-width: 600px)').matches;

	let open = $state(true);
	let frame = $state<{ crop: (maxBytes?: number) => Promise<File> }>();
	let ready = $state(false);
	/** The file is being made: the button answers once and what holds the frame waits. */
	let cutting = $state(false);
	/** The wait shows on the check only when it passes 300 ms, as in `Button`. */
	let waiting = $state(false);
	$effect(() => {
		if (!cutting) return;
		const timer = setTimeout(() => (waiting = true), 300);
		return () => {
			clearTimeout(timer);
			waiting = false;
		};
	});

	async function confirm() {
		if (!frame || !ready || cutting) return;
		cutting = true;
		const made = await frame.crop(maxBytes).catch(() => undefined);
		cutting = false;
		if (!made || made.size > maxBytes) return unfit();
		open = false;
		onframe(made);
	}

	function unfit() {
		open = false;
		onunfit();
	}

	function close() {
		if (!cutting) open = false;
	}

	$effect(() => {
		if (!open) onclose();
	});
</script>

{#snippet framing()}
	<CropFrame bind:this={frame} bind:ready {file} label={texts.frameLabel} zoomInLabel={texts.zoomInLabel} zoomOutLabel={texts.zoomOutLabel} onerror={unfit} />
{/snippet}

{#if wide}
	<Dialog bind:open label={texts.title} beforeclose={() => !cutting}>
		{#snippet header()}
			<div class="t-dialog-title">
				<h4>{texts.title}</h4>
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={texts.closeLabel} aria-disabled={cutting ? 'true' : undefined} onclick={close}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
			</div>
		{/snippet}
		{@render framing()}
		{#snippet footer()}<div class="t-dialog-end"><Button busy={cutting} disabled={!ready} onclick={confirm}>{texts.doneLabel}</Button></div>{/snippet}
	</Dialog>
{:else}
	<Sheet bind:open size="full" busy={cutting} label={texts.title}>
		{#snippet header()}
			<div class="t-sheet-head">
				<button type="button" class="t-iconbtn" aria-label={within ? 'Regresar' : texts.closeLabel} aria-disabled={cutting ? 'true' : undefined} onclick={close}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={within ? BACK : CLOSE} /></svg></button>
				<div><h4>{texts.title}</h4></div>
				<button type="button" class={['t-iconbtn', 't-iconbtn--primary', waiting && 'is-busy', !ready && 'is-disabled']} aria-label={texts.doneLabel} aria-busy={waiting ? 'true' : undefined} aria-disabled={cutting || !ready ? 'true' : undefined} onclick={confirm}>{#if waiting}<span class="t-spin" aria-hidden="true"></span>{:else}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHECK} /></svg>{/if}</button>
			</div>
		{/snippet}
		{@render framing()}
	</Sheet>
{/if}
