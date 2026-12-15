<script lang="ts">
	import '../shared/hold.js';
	import Menu from '../Menu/Menu.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import CropFrame from '../CropFrame/CropFrame.svelte';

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
		/** For a round photo: once an image is chosen, a sheet opens where the person frames it inside the circle, and `onselect` gets
		 * what was inside as a square file when they confirm; closing the sheet keeps what there was. These are its texts. Without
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
	const PHOTO = 'M440-440ZM120-120q-33 0-56.5-23.5T40-200v-480q0-33 23.5-56.5T120-760h126l74-80h240v80H355l-73 80H120v480h640v-360h80v360q0 33-23.5 56.5T760-120H120Zm640-560v-80h-80v-80h80v-80h80v80h80v80h-80v80h-80ZM440-260q75 0 127.5-52.5T620-440q0-75-52.5-127.5T440-620q-75 0-127.5 52.5T260-440q0 75 52.5 127.5T440-260Zm0-80q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29Z';
	const WARNING = 'm40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm330.5-51.5Q520-263 520-280t-11.5-28.5Q497-320 480-320t-28.5 11.5Q440-297 440-280t11.5 28.5Q463-240 480-240t28.5-11.5ZM440-360h80v-200h-80v200Zm40-100Z';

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
			framed = false;
			// Inside a sheet the frame is one more screen of it; opened as a sheet of its own it would close that one
			nested = !!input.closest('.t-sheet');
			sheet = true;
			return;
		}
		if (form) kept = file;
		onselect?.(file);
	}

	/** The image being framed in the sheet, until the sheet is gone. */
	let framing = $state<File>();
	let sheet = $state(false);
	let frame = $state<{ crop: () => Promise<File> }>();
	let frameReady = $state(false);
	/** The frame opened inside another sheet, as a section of it. */
	let nested = $state(false);
	/** The file is being made: the check answers once and the sheet waits. */
	let cutting = $state(false);
	/** The person confirmed: closing the sheet does not give the photo before back. */
	let framed = false;

	async function confirm() {
		if (!frame || cutting) return;
		cutting = true;
		framed = true;
		let file: File | undefined;
		try {
			file = await frame.crop();
		} catch {
			file = undefined;
		}
		cutting = false;
		// What cannot be drawn, or weighs more than the product takes once framed, is a file that is not accepted
		if (!file || file.size > maxBytes) return unfit();
		const input = picker();
		if (form && input) {
			const cut = new DataTransfer();
			cut.items.add(file);
			input.files = cut.files;
			kept = file;
		}
		sheet = false;
		onselect?.(file);
	}

	/** The chosen file cannot be framed: the sheet closes and the box says that it is not accepted. */
	function unfit() {
		framed = false;
		rejected = true;
		const input = picker();
		if (form && input) giveBack(input);
		sheet = false;
	}

	// Closed without confirming, the field of a form goes back to the photo it had
	function unframe() {
		const input = picker();
		if (!framed && form && input) giveBack(input);
		framing = undefined;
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
			><path d={failed ? WARNING : round ? PHOTO : ADD} /></svg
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
	{#if failed}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={WARNING} /></svg>{/if}{help}
</span>
{/if}
{/snippet}

{#if framing && crop}
	<Sheet bind:open={sheet} size="full" section={nested} busy={cutting} title={crop.title} closeLabel={crop.closeLabel} doneLabel={crop.doneLabel} doneDisabled={!frameReady} onsubmit={confirm} onclose={unframe}>
		<CropFrame bind:this={frame} bind:ready={frameReady} file={framing} label={crop.frameLabel} zoomInLabel={crop.zoomInLabel} zoomOutLabel={crop.zoomOutLabel} onerror={unfit} />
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
