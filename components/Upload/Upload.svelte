<script lang="ts">
	import '../shared/hold.js';
	import Button from '../Button/Button.svelte';
	import Dialog from '../Dialog/Dialog.svelte';
	import Menu from '../Menu/Menu.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import CropFrame from '../CropFrame/CropFrame.svelte';
	import { inSheet } from '../shared/in-sheet';
	import { STATUS_SYMBOLS } from '../shared/status';

	interface Props {
		/** The url of the chosen image. */
		image?: string;
		/** 0 to 100 while the product uploads; undefined when it does not. */
		progress?: number;
		/** What went wrong with the upload, said by the product. */
		error?: string;
		/** A profile photo: centered, with its menu under it, instead of on the left as in a form. */
		centered?: boolean;
		/** The profile photo: a circle with the same states as the square box. It is centered too. */
		round?: boolean;
		/** The main photo of something that sells, as a product: a square of 160, 1:1 as its cards show it, centered with its help under it. */
		large?: boolean;
		/** The text of the retry action of a failed upload; without it the box says Choose another. */
		retryLabel?: string;
		/** Help of the empty box: the types and size the product accepts. A round upload draws none without it. */
		hint?: string;
		/** What the product accepts, as the `accept` of a file input. */
		accept: string;
		maxBytes?: number;
		emptyLabel: string;
		/** What a screen reader says of the empty box, like "Agregar logotipo", when the box shows only `emptyLabel` and the sheet or the field says what is added. */
		emptyAriaLabel?: string;
		editLabel: string;
		editAriaLabel: string;
		chooseAnotherLabel: string;
		/** Used only with `onremove`: without it the menu offers only choosing another. */
		removeLabel: string;
		progressLabel: string;
		/** Said when the chosen file is not of an accepted type or is too big. */
		rejectedText: string;
		/** The name the photo is sent with in its form, also without JavaScript. With it the box is the label of its file field and,
		 * with a photo, a tap chooses another instead of opening the menu. */
		name?: string;
		/** The label of its field in a form, above the box; it names the file field too. */
		label?: string;
		/** In a form, the photo cannot be changed for now. */
		disabled?: boolean;
		/** In a form, why it cannot be changed: it takes the place of the help. */
		disabledReason?: string;
		/** With a photo, the page of the product where it is changed, as when it asks before replacing it: the box is a link to it,
		 * also without JavaScript, instead of opening a menu. An empty box still opens the file picker. */
		href?: string;
		/** For a round photo: once an image is chosen, a sheet opens on a phone and a dialog from 600, where the person frames it inside the circle, and `onselect` gets
		 * what was inside as a square file when they confirm; closing it keeps what there was. These are its texts. Without
		 * JavaScript the photo is sent whole. It does nothing in a box that is not round. */
		crop?: { title: string; doneLabel: string; closeLabel: string; frameLabel: string; zoomInLabel: string; zoomOutLabel: string };
		onselect?: (file: File) => void;
		onremove?: () => void;
	}

	let {
		image,
		progress,
		error = '',
		centered: centeredProp = false,
		round = false,
		large = false,
		retryLabel,
		hint,
		accept,
		maxBytes = Infinity,
		emptyLabel,
		emptyAriaLabel,
		editLabel,
		editAriaLabel,
		chooseAnotherLabel,
		removeLabel,
		progressLabel,
		rejectedText,
		name,
		label,
		disabled = false,
		disabledReason,
		href,
		crop,
		onselect,
		onremove
	}: Props = $props();

	const uid = $props.id();
	/** In a form the file stays in its field, so it travels with the form. */
	const form = $derived(name !== undefined);
	// A photo is uploaded centered, like the logo: in a form too
	const centered = $derived(centeredProp || round || large || form);
	// A camera with no plus, so it looks centered in its badge
	const CAMERA = 'M480-260q75 0 127.5-52.5T660-440q0-75-52.5-127.5T480-620q-75 0-127.5 52.5T300-440q0 75 52.5 127.5T480-260Zm0-80q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM160-120q-33 0-56.5-23.5T80-200v-480q0-33 23.5-56.5T160-760h126l74-80h240l74 80h126q33 0 56.5 23.5T880-680v480q0 33-23.5 56.5T800-120H160Zm0-80h640v-480H638l-73-80H395l-73 80H160v480Zm320-240Z';
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const EDIT = 'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z';
	const FAILED = STATUS_SYMBOLS.failed.shapes[0].d;
	const PHOTO = 'M440-440ZM120-120q-33 0-56.5-23.5T40-200v-480q0-33 23.5-56.5T120-760h126l74-80h240v80H355l-73 80H120v480h640v-360h80v360q0 33-23.5 56.5T760-120H120Zm640-560v-80h-80v-80h80v-80h80v80h80v80h-80v80h-80ZM440-260q75 0 127.5-52.5T620-440q0-75-52.5-127.5T440-620q-75 0-127.5 52.5T260-440q0 75 52.5 127.5T440-260Zm0-80q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29Z';

	const BACK = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	/** In a sheet, the frame is one more section of it. */
	const within = inSheet();

	let rejected = $state(false);
	/** In a form, the last photo it accepted: a rejected file gives its place back to it. */
	let kept: File | undefined;

	function giveBack(input: HTMLInputElement) {
		if (!kept) {
			input.value = '';
			return;
		}
		const back = new DataTransfer();
		back.items.add(kept);
		input.files = back.files;
	}

	// An upload the product says failed does not travel, and the same photo can be chosen again
	$effect(() => {
		if (!form || !error) return;
		kept = undefined;
		const input = picker();
		if (input) input.value = '';
	});

	const message = $derived(rejected ? rejectedText : error);
	const failed = $derived(!!message);
	const off = $derived(form && disabled);
	// What goes under the box: what failed, why it cannot be changed, or the types and size it takes
	const help = $derived(message || (off && disabledReason) || hint);
	const helped = $derived(!!help);
	// Remove is offered only when the product can remove the photo
	const items = $derived([
		{ value: 'again', label: chooseAnotherLabel },
		...(onremove ? [{ value: 'remove', label: removeLabel, danger: true, separated: true }] : [])
	]);

	function accepted(file: File) {
		const types = accept.split(',').map((t) => t.trim().toLowerCase());
		const name = file.name.toLowerCase();
		const type = types.some((t) =>
			t.startsWith('.')
				? name.endsWith(t)
				: t.endsWith('/*')
					? file.type.startsWith(t.slice(0, -1))
					: file.type === t
		);
		return type && file.size <= maxBytes;
	}

	// While it uploads, its field opens no picker: not from its label, nor from the keyboard
	function onclick(e: MouseEvent) {
		if (progress !== undefined) e.preventDefault();
	}

	function onchange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		// Outside a form the field is emptied, so the same file can be chosen again; in a form only a rejected file leaves it
		if (!form) input.value = '';
		// A cancelled picker can empty the field: the photo it shows goes back to it
		if (!file) {
			if (form) giveBack(input);
			return;
		}
		rejected = !accepted(file);
		if (rejected) {
			if (form) giveBack(input);
			return;
		}
		// A round photo is framed first: its file is given when the person confirms
		if (round && crop) {
			framing = file;
			wide = !!window.matchMedia?.('(min-width: 600px)').matches;
			open = true;
			return;
		}
		if (form) kept = file;
		onselect?.(file);
	}

	/** The image being framed, until its sheet or its dialog closes. */
	let framing = $state<File>();
	let open = $state(false);
	/** Framed in a dialog and not in a sheet. Decided when it opens: a phone that turns would lose the photo as it was framed. */
	let wide = $state(false);
	let frame = $state<{ crop: (maxBytes?: number) => Promise<File> }>();
	let frameReady = $state(false);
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
		if (!frame || !frameReady || cutting) return;
		cutting = true;
		const file = await frame.crop(maxBytes).catch(() => undefined);
		cutting = false;
		// What cannot be drawn, or weighs more than the product takes even at its smallest, is a file that is not accepted
		if (!file || file.size > maxBytes) return unfit();
		const input = picker();
		if (form && input) {
			kept = file;
			giveBack(input);
		}
		open = false;
		onselect?.(file);
	}

	/** The chosen file cannot be framed: the frame closes and the box says that it is not accepted. */
	function unfit() {
		rejected = true;
		open = false;
	}

	// The frame closed, however it did: the field of a form holds the last photo accepted, the framed one when the person confirmed and the one it had when not
	$effect(() => {
		if (open || !framing) return;
		const input = picker();
		if (form && input) giveBack(input);
		framing = undefined;
	});

	function close() {
		if (!cutting) open = false;
	}

	function picker() {
		return document.getElementById(`${uid}-file`) as HTMLInputElement | null;
	}

	function choose() {
		picker()?.click();
	}

	function onmenu(value: string) {
		if (value === 'again') choose();
		else onremove?.();
	}
</script>

<input id="{uid}-file" type="file" {accept} {name} disabled={off} aria-label={form && !label ? (image ? editAriaLabel : emptyAriaLabel) : undefined} hidden={!form} class={form ? 't-vh' : undefined} aria-describedby={form && helped ? `${uid}-help` : undefined} aria-invalid={form && error ? 'true' : undefined} {onclick} {onchange} />
{#snippet empty()}
	<span class="in">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"
			><path d={failed ? FAILED : round ? PHOTO : ADD} /></svg
		>{failed ? (retryLabel ?? chooseAnotherLabel) : emptyLabel}
	</span>
{/snippet}
<!-- Only a sign that the photo can be changed, seen without a cursor too: tapping the box already does it -->
{#snippet camera()}
	<span class="t-iconbtn t-iconbtn--float t-upload-cam" aria-hidden="true"><svg class="t-ico" viewBox="0 -960 960 960"><path d={CAMERA} /></svg></span>
{/snippet}
{#snippet field()}
<div class:t-upload-wrap--center={centered}>
{#if progress !== undefined}
	<div
		class={['t-upload', 'is-busy', round && 't-upload--round', large && !round && 't-upload--large']}
		role="progressbar"
		aria-label={progressLabel}
		aria-valuemin="0"
		aria-valuemax="100"
		aria-valuenow={progress}
		aria-describedby={helped ? `${uid}-help` : undefined}
	>
		{#if image}<img class="img t-img" src={image} alt="" />{/if}
		<span class="bar"><i style:width="{progress}%"></i></span>
	</div>
{:else if form}
	<span class="t-upload-wrap">
	<label
		for="{uid}-file"
		class={['t-upload', round && 't-upload--round', large && !round && 't-upload--large', !image && failed && 'is-error', off && 'is-disabled']}
	>
		{#if image}
			<img class="img t-img" src={image} alt="" />
		{:else}
			{@render empty()}
		{/if}
	</label>
	{#if image && !off}
		{@render camera()}
	{/if}
	</span>
{:else if image && href}
	<span class="t-upload-wrap">
	<a {href} class={['t-upload', round && 't-upload--round', large && !round && 't-upload--large']} aria-label={editAriaLabel}>
		<img class="img t-img" src={image} alt="" />
		<span class="t-upload-ov" aria-hidden="true">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={EDIT} /></svg>{editLabel}
		</span>
	</a>
	{@render camera()}
	</span>
{:else if image}
	<span class="t-upload-wrap">
	<Menu {items} label={editAriaLabel} triggerClass={round ? 't-upload t-upload--round' : large ? 't-upload t-upload--large' : 't-upload'} center={centered} onselect={onmenu}>
		{#snippet trigger()}
			<img class="img t-img" src={image} alt="" />
			<span class="t-upload-ov" aria-hidden="true">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={EDIT} /></svg>{editLabel}
			</span>
		{/snippet}
	</Menu>
	{@render camera()}
	</span>
{:else}
	<button
		type="button"
		class="t-upload"
		class:t-upload--round={round}
		class:t-upload--large={large && !round}
		class:is-error={failed}
		aria-label={failed ? undefined : emptyAriaLabel}
		aria-describedby={helped ? `${uid}-help` : undefined}
		onclick={choose}
	>
		{@render empty()}
	</button>
{/if}
</div>
{#if helped}
<span class="t-help" class:t-help--error={failed} class:t-help--center={centered} id="{uid}-help">
	{#if failed}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={FAILED} /></svg>{/if}{help}
</span>
{/if}
{/snippet}

{#snippet cropping(texts: NonNullable<typeof crop>)}
	<CropFrame bind:this={frame} bind:ready={frameReady} file={framing!} label={texts.frameLabel} zoomInLabel={texts.zoomInLabel} zoomOutLabel={texts.zoomOutLabel} onerror={unfit} />
{/snippet}

{#if framing && crop && wide}
	<Dialog bind:open label={crop.title} beforeclose={() => !cutting}>
		{#snippet header()}
			<div class="t-dialog-title">
				<h4>{crop.title}</h4>
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={crop.closeLabel} aria-disabled={cutting ? 'true' : undefined} onclick={close}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
			</div>
		{/snippet}
		{@render cropping(crop)}
		{#snippet footer()}<div class="t-dialog-end"><Button busy={cutting} disabled={!frameReady} onclick={confirm}>{crop.doneLabel}</Button></div>{/snippet}
	</Dialog>
{:else if framing && crop}
	<Sheet bind:open size="full" busy={cutting} label={crop.title}>
		{#snippet header()}
			<div class="t-sheet-head">
				<button type="button" class="t-iconbtn" aria-label={within ? 'Regresar' : crop.closeLabel} aria-disabled={cutting ? 'true' : undefined} onclick={close}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={within ? BACK : CLOSE} /></svg></button>
				<div><h4>{crop.title}</h4></div>
				<button type="button" class={['t-iconbtn', 't-iconbtn--primary', waiting && 'is-busy', !frameReady && 'is-disabled']} aria-label={crop.doneLabel} aria-busy={waiting ? 'true' : undefined} aria-disabled={cutting || !frameReady ? 'true' : undefined} onclick={confirm}>{#if waiting}<span class="t-spin" aria-hidden="true"></span>{:else}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHECK} /></svg>{/if}</button>
			</div>
		{/snippet}
		{@render cropping(crop)}
	</Sheet>
{/if}
{#if form}
	<div class="t-field" style:align-items="center">
		{#if label}<label class="t-label" for="{uid}-file">{label}</label>{/if}
		{@render field()}
	</div>
{:else}
	{@render field()}
{/if}
