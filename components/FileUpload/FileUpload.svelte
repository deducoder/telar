<script module lang="ts">
	import type { CropTexts } from '../CropLayer/CropLayer.svelte';

	/** A file of the list: one that a person chose, or one that the product already has. */
	export interface FileItem {
		name: string;
		/** How many bytes it weighs. */
		size?: number;
		/** The address of its picture. Telar gives one to a picture that a person chooses, and it lasts while the piece draws it. */
		image?: string;
		/** From 0 to 100 while the product uploads it. */
		progress?: number;
		/** What went wrong with it, in a few words («No se subió.»), until the product tries again. */
		error?: string;
		/** What a person chose. One that comes from the server has none, and does not travel with its form. */
		file?: File;
	}

	/** What the piece says. Each one has its words; the product changes the ones it wants. */
	export interface FileTexts {
		choose: string;
		chooseMany: string;
		/** In a square, where only one word fits. */
		add: string;
		/** What a photo opens when it is touched, for a screen reader. */
		change: string;
		/** What takes the place of a photo, in its menu and where it failed. */
		anotherPhoto: string;
		/** The same for a document, in the menu of `compact`. */
		anotherFile: string;
		takeOff: string;
		/** The name of the list, for a screen reader. */
		chosen: string;
		/** The type of a picture, before what it weighs. */
		picture: string;
		remove: (name: string) => string;
		cancel: (name: string) => string;
		/** The name of its bar, for a screen reader. */
		uploading: (name: string) => string;
		retry: string;
		/** The name of what tries again, for a screen reader. */
		retryFile: (name: string) => string;
		/** Which files did not go in. What is accepted goes after it: it is the `hint`. */
		rejected: (names: string[]) => string;
		/** How many of the ones just chosen did not fit, and how many can there be. */
		over: (left: number, max: number) => string;
		/** The title of the layer that frames a photo, and what each of its controls says. */
		crop: CropTexts;
	}

	const TEXTS: FileTexts = {
		choose: 'Elegir archivo',
		chooseMany: 'Elegir archivos',
		add: 'Agregar',
		change: 'Cambiar foto',
		anotherPhoto: 'Elegir otra',
		anotherFile: 'Elegir otro',
		takeOff: 'Quitar',
		chosen: 'Archivos elegidos',
		picture: 'Foto',
		remove: (name) => `Quitar ${name}`,
		cancel: (name) => `Cancelar la subida de ${name}`,
		uploading: (name) => `Subiendo ${name}`,
		retry: 'Reintentar',
		retryFile: (name) => `Reintentar ${name}`,
		rejected: ([first, ...rest]) => (!rest.length ? `«${first}» no se puede usar.` : rest.length === 1 ? `«${first}» y «${rest[0]}» no se pueden usar.` : `«${first}» y ${rest.length} más no se pueden usar.`),
		over: (left, max) => `${left === 1 ? 'No entró 1 archivo' : `No entraron ${left} archivos`}. ${max === 1 ? 'Solo cabe uno' : `El máximo es ${max}`}.`,
		crop: { title: 'Encuadra la foto', doneLabel: 'Usar foto', closeLabel: 'Cerrar', frameLabel: 'Mueve la foto', zoomInLabel: 'Acercar', zoomOutLabel: 'Alejar' }
	};

	/** The items made here, for what a person chose. */
	const made = new WeakSet<FileItem>();
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { onDestroy, onMount, tick, untrack } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import CropLayer from '../CropLayer/CropLayer.svelte';
	import Menu from '../Menu/Menu.svelte';
	import { accepts, typeOf } from '../shared/accept';
	import { leaveTo } from '../shared/focusable';
	import { onForm } from '../shared/form';
	import { STATUS_SYMBOLS } from '../shared/status';
	import { cut, ending, weight } from './describe';
	import { hold, isPreview, previewOf, release } from './previews';

	interface Props {
		/** What was chosen. With `bind:files` Telar adds and removes; without it, each new list of the product rules. It can start as `undefined`. */
		files?: FileItem[];
		/** The name of the field. */
		label: string;
		/** What it accepts, before anything is chosen: types and weight. */
		hint?: string;
		/** What is wrong, in the words of the product. */
		error?: string;
		/** The types it accepts, as the `accept` of a file input. A photo is any image, without it. */
		accept?: string;
		/** The most that each file weighs, in bytes. */
		maxBytes?: number;
		/** Several files, not one. */
		multiple?: boolean;
		/** With `multiple`, how many there can be: when they are all there, it offers no more. */
		max?: number;
		/** A dashed zone to drop files on instead of the button, when they are the main thing of the page. With `grid` it is one more square after the first one. They can be dropped on the button too. */
		dropzone?: boolean;
		/** What was chosen goes in a grid and not in rows: pictures are told apart by looking at them. */
		grid?: boolean;
		/** One photo, which is seen large: touching it chooses another or takes it off. */
		photo?: boolean;
		/** The shape of the photo: the one it has where it is seen afterwards. */
		shape?: 'square' | 'round';
		/** With `photo`, a square of 160 and not of 120: the main photo of something. */
		large?: boolean;
		/** The whole piece is one button of 44, for a row, a bar or a chat, with one file. What happened is told by the product beside it: see `onreject`. */
		compact?: boolean;
		/** With `photo` or `compact`, the symbol it has with nothing chosen, as the path of an icon of 960 (as in `Menu`). Without it, a camera for a photo and an arrow for a document. */
		icon?: string;
		/** With a round `photo`, the person frames it in its circle before the product receives it: in a sheet on a phone and in a dialog from 600. */
		crop?: boolean;
		/** The name the files travel with in their form, without JavaScript too. */
		name?: string;
		/** Nothing can be chosen, tried again or taken off. */
		disabled?: boolean;
		/** Why it is off, in place of the hint. */
		disabledReason?: string;
		texts?: Partial<FileTexts>;
		/** The files that came in: the product uploads them. */
		onselect?: (items: FileItem[]) => void;
		/** What was chosen and did not go in, already in words: with `compact` there is no room to read it. */
		onreject?: (message: string) => void;
		/** The one that was removed, or canceled while it went up. */
		onremove?: (item: FileItem) => void;
		/** The one that failed and has to go up again. Without it, it is only removed. */
		onretry?: (item: FileItem) => void;
	}

	let { files = $bindable(), label, hint, error, accept: acceptProp, maxBytes = Infinity, multiple = false, max = Infinity, dropzone = false, grid = false, photo = false, shape = 'square', large = false, compact = false, icon, crop = false, name, disabled = false, disabledReason, texts, onselect, onreject, onremove, onretry }: Props = $props();

	const UP = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
	const DOCUMENT = 'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const AGAIN = 'M204-318q-22-38-33-78t-11-82q0-134 93-228t227-94h7l-64-64 56-56 160 160-160 160-56-56 64-64h-7q-100 0-170 70.5T240-478q0 26 6 51t18 49l-60 60ZM481-40 321-200l160-160 56 56-64 64h7q100 0 170-70.5T720-482q0-26-6-51t-18-49l60-60q22 38 33 78t11 82q0 134-93 228t-227 94h-7l64 64-56 56Z';
	const CAMERA = 'M480-260q75 0 127.5-52.5T660-440q0-75-52.5-127.5T480-620q-75 0-127.5 52.5T300-440q0 75 52.5 127.5T480-260Zm0-80q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM160-120q-33 0-56.5-23.5T80-200v-480q0-33 23.5-56.5T160-760h126l74-80h240l74 80h126q33 0 56.5 23.5T880-680v480q0 33-23.5 56.5T800-120H160Zm0-80h640v-480H638l-73-80H395l-73 80H160v480Z';
	const FAILED = STATUS_SYMBOLS.failed.shapes[0].d!;

	const uid = $props.id();
	const says = $derived({ ...TEXTS, ...texts });
	const list = $derived(files ?? []);
	const accept = $derived(acceptProp ?? (photo ? 'image/*' : undefined));

	let root = $state<HTMLElement>();
	let input = $state<HTMLInputElement>();

	/** It is one file and its own box, not a list under what adds. */
	const single = $derived(photo || compact);
	const many = $derived(multiple && !single);
	/** How many can there be. */
	const most = $derived(many ? max : 1);
	const free = $derived(list.length < most);
	const takes = $derived(!disabled && (free || swaps));
	/** In a grid, what adds is one more square of it. */
	const cell = $derived(grid && dropzone && free && list.length > 0);
	/** The one that is there gives its place to another one, unless it is going up. */
	const swaps = $derived(single && !free && going(list[0]) === undefined);

	/** Which files did not go in the last time, and why. */
	let refused = $state('');
	const wrong = $derived(refused || (single && list[0] && failed(list[0])) || error);
	const help = $derived((disabled && disabledReason) || hint);
	/** How far it is with a ring and not with a bar: what is square or round. */
	const rings = $derived(grid || single);
	const empty = $derived(icon ?? (photo ? CAMERA : UP));

	/** The pictures it draws: their addresses are its own to release. */
	const held = new Set<File>();
	const isPicture = (file: File) => typeOf(file).startsWith('image/');
	function picture(file: File): string {
		if (!held.has(file)) {
			held.add(file);
			hold(file);
		}
		return previewOf(file)!;
	}
	$effect.pre(() => {
		const now = list.flatMap(({ file }) => (file && isPicture(file) ? [file] : []));
		untrack(() => {
			for (const file of held) if (!now.includes(file) && held.delete(file)) release(file);
			for (const file of now) picture(file);
			// One that was here before, as in a step that a person comes back to
			for (const item of list) if (made.has(item) && item.file && !item.image && isPicture(item.file)) item.image = picture(item.file);
		});
	});
	onDestroy(() => {
		for (const file of held) if (release(file)) for (const item of list) if (made.has(item) && item.file === file && isPreview(file, item.image ?? '')) item.image = undefined;
		held.clear();
	});

	/** The addresses that draw nothing. */
	const broken = new SvelteSet<string>();
	/** The picture of an item: the one of the product or the one of what was chosen. */
	function shown({ file, image }: FileItem): string | undefined {
		const url = image && !(file && isPreview(file, image)) ? image : file && isPicture(file) ? picture(file) : undefined;
		return url && !broken.has(url) ? url : undefined;
	}
	/** One that ended before the page ran, as in what the server draws, says nothing more; without a size it is asked, as not every one without it is broken. */
	const drawn = (url: string) => (image: HTMLImageElement) => {
		if (image.complete && !image.naturalWidth) image.decode?.().catch(() => image.isConnected && broken.add(url));
	};

	/** How far it is, from 0 to 100, or nothing when it does not go up. */
	const going = ({ progress }: FileItem) => (progress === undefined || progress === null ? undefined : Math.round(Math.min(Math.max(progress || 0, 0), 100)));
	const failed = (item: FileItem) => (going(item) === undefined && item.error) || undefined;

	/** Which one failed and what happened, in one sentence. */
	const told = ({ name, error = '' }: FileItem) => `${name}: ${/^.[a-záéíóúñü]/.test(error) ? error[0].toLowerCase() : error[0]}${error.slice(1)}`;

	const about = ({ name, size, file, image }: FileItem) => [(file ? isPicture(file) : image) ? says.picture : ending(name), size === undefined ? '' : weight(size)].filter(Boolean).join(', ');

	/** `folders` are the ones of what was dropped that are a folder, which look like a file without type. */
	function take(chosen: File[], folders?: Set<File>) {
		const [fine, not] = [true, false].map((good) => chosen.filter((file) => (accepts(file, accept, maxBytes) && !folders?.has(file)) === good));
		const room = swaps ? 1 : Math.max(most - list.length, 0);
		const left = fine.length - Math.min(room, fine.length);
		refused = [not.length && [says.rejected(not.map(({ name }) => name)), hint], left && says.over(left, most)].flat().filter(Boolean).join(' ');
		if (refused) onreject?.(refused);
		const [first] = fine;
		if (photo && shape === 'round' && crop && room && first && isPicture(first)) framing = first;
		else add(fine.slice(0, room));
	}

	/** The photo being framed, until its layer closes. */
	let framing = $state.raw<File>();

	function add(chosen: File[]) {
		if (!chosen.length) return;
		const items = chosen.map((file) => {
			const item: FileItem = $state({ name: file.name, size: file.size, image: isPicture(file) ? picture(file) : undefined, file });
			made.add(item);
			return item;
		});
		files = [...(swaps ? [] : list), ...items];
		// The product can send the form as it hears them
		carry();
		onselect?.(items);
	}

	function remove(item: FileItem) {
		refused = '';
		files = list.filter((one) => one !== item);
		onremove?.(item);
	}

	function onchange() {
		const chosen = [...(input!.files ?? [])];
		if (chosen.length) take(chosen);
		carry();
	}

	/** What its field of the browser holds: with a name, what travels with the form, which is what was chosen now, before or by dropping it. Without one it stays empty, so the same file can be chosen again. */
	function carry() {
		const travels = name === undefined ? [] : list.flatMap((item) => (item.file && !failed(item) ? [item.file] : []));
		const held = [...(input!.files ?? [])];
		if (held.length === travels.length && held.every((file, place) => file === travels[place])) return;
		const data = new DataTransfer();
		for (const file of travels) data.items.add(file);
		input!.files = data.files;
	}

	onMount(() => {
		const first = list;
		// Chosen before the page ran
		if (input!.files?.length) onchange();
		return onForm(input, {
			sent: () => {},
			reset() {
				if (name === undefined) return;
				refused = '';
				files = first;
				// The browser emptied its field, also when the list is the same
				carry();
			}
		});
	});
	$effect(carry);

	/** Files are over it, and it takes them if they are dropped. */
	let over = $state(false);
	/** Its fieldset can be off too, which only the browser knows. */
	const drops = () => takes && !input!.matches(':disabled');
	/** What the drag entered last: it leaves the piece when it leaves that. */
	let entered: EventTarget | null = null;
	const brings = ({ dataTransfer }: DragEvent) => !!dataTransfer?.types.includes('Files');
	function ondragover(event: DragEvent) {
		if (!brings(event)) return;
		// Also where nothing fits: the browser would open the file in place of the page
		event.preventDefault();
		if (event.type === 'dragenter') entered = event.target;
		over = drops();
		event.dataTransfer!.dropEffect = over ? 'copy' : 'none';
	}
	function ondragleave({ target }: DragEvent) {
		if (target === entered) over = false;
	}
	function ondrop(event: DragEvent) {
		if (!brings(event)) return;
		event.preventDefault();
		over = false;
		if (!drops()) return;
		const brought = [...event.dataTransfer!.items].flatMap((one) => {
			const file = one.kind === 'file' && one.getAsFile();
			return file ? [{ file, folder: !!one.webkitGetAsEntry?.()?.isDirectory }] : [];
		});
		take(brought.map(({ file }) => file), new Set(brought.filter(({ folder }) => folder).map(({ file }) => file)));
	}

	const items = $derived([
		{ value: 'another', label: photo ? says.anotherPhoto : says.anotherFile },
		{ value: 'off', label: says.takeOff, danger: true, separated: true }
	]);
	function onmenu(what: string) {
		if (what === 'another') input!.click();
		else remove(list[0]);
	}

	/** The control that has the focus and its place in the list. */
	let at: { control: HTMLElement; place: number } | undefined;
	function onfocusin({ target }: FocusEvent) {
		const control = target as HTMLElement;
		at = { control, place: [...root!.querySelectorAll('li')].findIndex((one) => one.contains(control)) };
		const { place } = at;
		// A layer that opens from it gives the focus back to the one that took its place
		leaveTo(control, () => heir(place));
	}
	/** Who takes the focus of a control that leaves: the X of its file, the one that takes its place, the last one, what is there, or what adds. */
	function heir(place: number): HTMLElement | null | undefined {
		const off = [...(root?.querySelectorAll<HTMLElement>('.t-file-off') ?? [])];
		return off[Math.min(place < 0 ? off.length : place, off.length - 1)] ?? root?.querySelector('button') ?? input;
	}
	/** Gives the focus of a control that left to its heir, unless the person is in another place. `leaving` is the layer that closes, when it still has it. */
	function pass(leaving?: Element | null) {
		if (!at || (at.control.isConnected && !at.control.hidden)) return;
		const now = document.activeElement;
		if (now && now !== document.body && now !== at.control && !leaving?.contains(now)) return;
		const next = heir(at.place);
		at = undefined;
		next?.focus({ preventScroll: true });
	}
	$effect(() => {
		void list.map((item) => [going(item), failed(item)]);
		void free;
		pass();
	});

	async function onclose() {
		framing = undefined;
		const layer = document.activeElement?.closest('[aria-modal="true"]');
		// The layer first gives the focus back to what opened it, which may no longer be in sight
		await tick();
		await tick();
		pass(layer && !layer.contains(root!) ? layer : undefined);
	}
</script>

{#if framing}
	{@const file = framing}
	<CropLayer {file} texts={says.crop} {maxBytes} onframe={(framed) => add([framed])} onunfit={() => onreject?.((refused = [says.rejected([file.name]), hint].filter(Boolean).join(' ')))} {onclose} />
{/if}

{#snippet symbol(path: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>{/snippet}

{#snippet named(name: string)}
	{@const [start, end] = cut(name)}
	<span class="t-file-name" title={name}><span class="t-vh">{name}</span><span aria-hidden="true">{start}</span><span aria-hidden="true">{end}</span></span>
{/snippet}

{#snippet picked(url: string, alt = '')}{#key url}<img class="t-img" src={url} {alt} draggable="false" onerror={() => broken.add(url)} {@attach drawn(url)} />{/key}{/snippet}

{#snippet lead(item: FileItem)}
	{@const url = shown(item)}
	{#if url}{@render picked(url)}{:else}{@render symbol(DOCUMENT)}{/if}
{/snippet}

{#snippet bar(item: FileItem, now: number, shape: string)}
	<span class={shape} role="progressbar" aria-label={says.uploading(item.name)} aria-valuemin="0" aria-valuemax="100" aria-valuenow={now}><i style:--v="{now}%"></i></span>
{/snippet}

{#snippet off(item: FileItem, now?: number, plain = '')}
	<!-- One same button as it goes up and when it ends, so the focus stays on it -->
	<button type="button" class={['t-iconbtn t-file-off', plain]} {disabled} aria-label={now === undefined ? says.remove(item.name) : says.cancel(item.name)} onclick={() => remove(item)}>
		{#if rings && now !== undefined}
			<!-- A share of a dash is a share of the side of its view, so the ring measures that -->
			{@const [side, radius] = compact ? [44, 20] : [48, 17]}
			<svg class="t-file-ring" viewBox="0 0 {side} {side}" aria-hidden="true"><circle cx={side / 2} cy={side / 2} r={radius} /><circle cx={side / 2} cy={side / 2} r={radius} pathLength={side} style:--t-r="{now}%" /></svg>
		{/if}
		{@render symbol(CLOSE)}
	</button>
{/snippet}

{#snippet adds(shape: string, path: string, text: string)}<label class={['t-file-add', shape, disabled && 'is-disabled']} for="{uid}-file">{@render symbol(path)}<span id="{uid}-add">{text}</span></label>{/snippet}

{#snippet box(item: FileItem | undefined)}
	{@const shaped = ['t-upload', shape === 'round' ? 't-upload--round' : large && 't-upload--large']}
	{@const now = item && going(item)}
	{@const bad = item && failed(item)}
	{@const url = item && shown(item)}
	{#snippet inside()}{#if url}<img class="img t-img" src={url} alt="" draggable="false" onerror={() => broken.add(url)} {@attach drawn(url)} />{:else}{@render symbol(empty)}{/if}{/snippet}
	{#snippet still()}<span class={[shaped, 'is-disabled']} role="img" aria-label={item?.name}>{@render inside()}</span>{/snippet}
	<span class="t-upload-wrap">
		{#if !item}
			<label class={[shaped, 't-file-add', dropzone && 't-file-dash', wrong && 'is-error', disabled && 'is-disabled']} for="{uid}-file"><span class="in">{@render symbol(empty)}<span id="{uid}-add">{says.add}</span></span></label>
		{:else if now !== undefined}
			<span class={[shaped, 'is-busy']}>{@render inside()}</span>
			{@render bar(item, now, 't-vh')}
			{@render off(item, now)}
		{:else if disabled}
			{@render still()}
		{:else if bad && onretry}
			<button type="button" class={[shaped, 'is-bad']} aria-label={says.retryFile(item.name)} onclick={() => onretry(item)}>{@render inside()}<span class="t-iconbtn t-file-retry">{@render symbol(AGAIN)}</span></button>
		{:else}
			<Menu {items} label={says.change} triggerClass={[shaped, bad && 'is-bad'].flat().filter(Boolean).join(' ')} center onselect={onmenu} trigger={inside} />
			<span class="t-iconbtn t-iconbtn--float t-upload-cam" aria-hidden="true">{@render symbol(CAMERA)}</span>
		{/if}
	</span>
{/snippet}

{#snippet button(item: FileItem | undefined)}
	{@const shaped = ['t-file-one', photo && shape !== 'round' && 't-file-one--square']}
	{@const now = item && going(item)}
	{@const bad = item && failed(item)}
	{#snippet inside()}{#if item}{@render lead(item)}{/if}{/snippet}
	{#snippet still()}<span class={[shaped, 'is-disabled']} role="img" aria-label={item?.name}>{@render inside()}</span>{/snippet}
	{#if !item}
		<label class={[shaped, 't-file-add', disabled && 'is-disabled']} for="{uid}-file">{@render symbol(empty)}<span class="t-vh" id="{uid}-add">{says.add}</span></label>
	{:else if now !== undefined}
		{@render bar(item, now, 't-vh')}
		{@render off(item, now, 't-iconbtn--plain')}
	{:else if disabled}
		{@render still()}
	{:else if bad && onretry}
		<button type="button" class={[shaped, 'is-bad']} aria-label={`${label}: ${bad} ${says.retry}`} onclick={() => onretry(item)}>{@render symbol(AGAIN)}</button>
	{:else}
		<Menu {items} label={`${label}: ${item.name}`} triggerClass={[shaped, bad && 'is-bad'].flat().filter(Boolean).join(' ')} onselect={onmenu} trigger={inside} />
	{/if}
{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={root} class={['t-file', compact ? 't-file--compact' : 't-field', photo && !compact && 't-file--photo', over && 'is-drop']} role="group" aria-labelledby="{uid}-label" {onfocusin} ondragenter={ondragover} {ondragover} {ondragleave} {ondrop}>
	<span class={compact ? 't-vh' : 't-label'} id="{uid}-label">{label}</span>
	<input bind:this={input} id="{uid}-file" class="t-vh" type="file" {name} {accept} {disabled} multiple={many} hidden={!free} aria-labelledby="{uid}-label {uid}-add" aria-describedby={wrong || help ? `${uid}-says` : undefined} aria-invalid={error ? 'true' : undefined} {onchange} />
	{#if compact}{@render button(list[0])}{:else if photo}{@render box(list[0])}{:else if free && !cell}{@render adds(dropzone ? 't-file-zone' : 't-btn t-btn--secondary', UP, many ? says.chooseMany : says.choose)}{/if}
	<div role="status" class={[compact && 't-vh']} id="{uid}-says">{#if wrong}<span class={['t-help t-help--error', photo && 't-help--center']}>{@render symbol(FAILED)}{wrong}{#if photo && !compact && !disabled && list[0] && failed(list[0])}{' '}<button type="button" class="t-file-again" onclick={() => input!.click()}>{says.anotherPhoto}</button>{/if}</span>{:else if help}<span class={['t-help', photo && 't-help--center']}>{help}</span>{/if}</div>
	{#if list.length && !single}
		<ul class={grid ? 't-file-grid' : 't-file-rows'} aria-label={says.chosen}>
			{#each list as item}
				{@const now = going(item)}
				{@const wrong = failed(item)}
				{#if grid}
					{@const url = shown(item)}
					<li class={[now !== undefined && 'is-busy', wrong && 'is-error']}>
						{#if url}{@render picked(url, item.name)}{:else}<span class="t-file-doc">{@render symbol(DOCUMENT)}{@render named(item.name)}</span>{/if}
						{#if now !== undefined}{@render bar(item, now, 't-vh')}{/if}
						{@render off(item, now)}
						{#if wrong && onretry && !disabled}<button type="button" class="t-iconbtn t-file-retry" aria-label={says.retryFile(item.name)} onclick={() => onretry(item)}>{@render symbol(AGAIN)}</button>{/if}
					</li>
				{:else}
					<li>
						<span class="t-file-lead">{@render lead(item)}</span>
						<span class="t-file-text">
							{@render named(item.name)}
							{#if now !== undefined}
								<small>{@render bar(item, now, 't-file-bar')}{now} %</small>
							{:else if wrong}
								<small class="is-error"><span>{@render symbol(FAILED)}<span>{wrong}</span></span>{#if onretry && !disabled}<button type="button" class="t-file-again" aria-label={says.retryFile(item.name)} onclick={() => onretry(item)}>{says.retry}</button>{/if}</small>
							{:else}
								<small>{about(item)}</small>
							{/if}
						</span>
						{@render off(item, now, 't-iconbtn--plain')}
					</li>
				{/if}
			{/each}
			{#if cell}<li>{@render adds('t-file-zone', PLUS, says.add)}</li>{/if}
		</ul>
	{/if}
	<!-- One that fails is heard, wherever the person is. A square has no room for what happened: it goes under them, by its name -->
	{#if !single}<div class={grid ? 't-file-failed' : 't-vh'} role="status">{#each list.filter(failed) as item}<span class="t-help t-help--error">{@render symbol(FAILED)}<span>{told(item)}</span></span>{/each}</div>{/if}
</div>
