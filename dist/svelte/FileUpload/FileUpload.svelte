<script module lang="ts">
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
	}

	const TEXTS: FileTexts = {
		choose: 'Elegir archivo',
		chooseMany: 'Elegir archivos',
		add: 'Agregar',
		chosen: 'Archivos elegidos',
		picture: 'Foto',
		remove: (name) => `Quitar ${name}`,
		cancel: (name) => `Cancelar la subida de ${name}`,
		uploading: (name) => `Subiendo ${name}`,
		retry: 'Reintentar',
		retryFile: (name) => `Reintentar ${name}`,
		rejected: ([first, ...rest]) => (!rest.length ? `«${first}» no se puede usar.` : rest.length === 1 ? `«${first}» y «${rest[0]}» no se pueden usar.` : `«${first}» y ${rest.length} más no se pueden usar.`),
		over: (left, max) => `${left === 1 ? 'No entró 1 archivo' : `No entraron ${left} archivos`}. ${max === 1 ? 'Solo cabe uno' : `El máximo es ${max}`}.`
	};

	/** The items made here, for what a person chose. */
	const made = new WeakSet<FileItem>();
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { onDestroy, untrack } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { accepts, typeOf } from '../shared/accept';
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
		/** The types it accepts, as the `accept` of a file input. */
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
		texts?: Partial<FileTexts>;
		/** The files that came in: the product uploads them. */
		onselect?: (items: FileItem[]) => void;
		/** The one that was removed, or canceled while it went up. */
		onremove?: (item: FileItem) => void;
		/** The one that failed and has to go up again. Without it, it is only removed. */
		onretry?: (item: FileItem) => void;
	}

	let { files = $bindable(), label, hint, error, accept, maxBytes = Infinity, multiple = false, max = Infinity, dropzone = false, grid = false, texts, onselect, onremove, onretry }: Props = $props();

	const UP = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
	const DOCUMENT = 'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const AGAIN = 'M204-318q-22-38-33-78t-11-82q0-134 93-228t227-94h7l-64-64 56-56 160 160-160 160-56-56 64-64h-7q-100 0-170 70.5T240-478q0 26 6 51t18 49l-60 60ZM481-40 321-200l160-160 56 56-64 64h7q100 0 170-70.5T720-482q0-26-6-51t-18-49l60-60q22 38 33 78t11 82q0 134-93 228t-227 94h-7l64 64-56 56Z';
	const FAILED = STATUS_SYMBOLS.failed.shapes[0].d!;

	const uid = $props.id();
	const says = $derived({ ...TEXTS, ...texts });
	const list = $derived(files ?? []);

	let root = $state<HTMLElement>();
	let input = $state<HTMLInputElement>();

	/** How many can there be. */
	const most = $derived(multiple ? max : 1);
	const free = $derived(list.length < most);
	/** In a grid, what adds is one more square of it. */
	const cell = $derived(grid && dropzone && free && list.length > 0);

	/** Which files did not go in the last time, and why. */
	let refused = $state('');
	const wrong = $derived(refused || error);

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
		const room = Math.max(most - list.length, 0);
		const left = fine.length - Math.min(room, fine.length);
		refused = [not.length && [says.rejected(not.map(({ name }) => name)), hint], left && says.over(left, most)].flat().filter(Boolean).join(' ');
		add(fine.slice(0, room));
	}

	function add(chosen: File[]) {
		if (!chosen.length) return;
		const items = chosen.map((file) => {
			const item: FileItem = $state({ name: file.name, size: file.size, image: isPicture(file) ? picture(file) : undefined, file });
			made.add(item);
			return item;
		});
		files = [...list, ...items];
		onselect?.(items);
	}

	function remove(item: FileItem) {
		refused = '';
		files = list.filter((one) => one !== item);
		onremove?.(item);
	}

	function onchange() {
		const chosen = [...(input!.files ?? [])];
		// So the same file can be chosen again
		input!.value = '';
		if (chosen.length) take(chosen);
	}

	/** Files are over it, and it takes them if they are dropped. */
	let over = $state(false);
	/** What the drag entered last: it leaves the piece when it leaves that. */
	let entered: EventTarget | null = null;
	const brings = ({ dataTransfer }: DragEvent) => !!dataTransfer?.types.includes('Files');
	function ondragover(event: DragEvent) {
		if (!brings(event)) return;
		// Also where nothing fits: the browser would open the file in place of the page
		event.preventDefault();
		if (event.type === 'dragenter') entered = event.target;
		over = free;
		event.dataTransfer!.dropEffect = free ? 'copy' : 'none';
	}
	function ondragleave({ target }: DragEvent) {
		if (target === entered) over = false;
	}
	function ondrop(event: DragEvent) {
		if (!brings(event)) return;
		event.preventDefault();
		over = false;
		if (!free) return;
		const brought = [...event.dataTransfer!.items].flatMap((one) => {
			const file = one.kind === 'file' && one.getAsFile();
			return file ? [{ file, folder: !!one.webkitGetAsEntry?.()?.isDirectory }] : [];
		});
		take(brought.map(({ file }) => file), new Set(brought.filter(({ folder }) => folder).map(({ file }) => file)));
	}

	/** The control that has the focus and its place in the list. */
	let at: { control: HTMLElement; place: number } | undefined;
	function onfocusin({ target }: FocusEvent) {
		const control = target as HTMLElement;
		at = { control, place: [...root!.querySelectorAll('li')].findIndex((one) => one.contains(control)) };
	}
	// A control that leaves with the focus gives it to the X of its file, to the one that takes its place, to the last one, or to what adds
	$effect(() => {
		void list.map((item) => [going(item), failed(item)]);
		void free;
		if (!at || at.control.isConnected || (document.activeElement ?? document.body) !== document.body) return;
		const off = [...root!.querySelectorAll<HTMLElement>('.t-file-off')];
		const next = off[Math.min(at.place < 0 ? off.length : at.place, off.length - 1)] ?? input;
		at = undefined;
		next?.focus({ preventScroll: true });
	});
</script>

{#snippet symbol(path: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>{/snippet}

{#snippet named(name: string)}
	{@const [start, end] = cut(name)}
	<span class="t-file-name" title={name}><span class="t-vh">{name}</span><span aria-hidden="true">{start}</span><span aria-hidden="true">{end}</span></span>
{/snippet}

{#snippet photo(url: string, alt = '')}{#key url}<img class="t-img" src={url} {alt} draggable="false" onerror={() => broken.add(url)} {@attach drawn(url)} />{/key}{/snippet}

{#snippet lead(item: FileItem)}
	{@const url = shown(item)}
	{#if url}{@render photo(url)}{:else}{@render symbol(DOCUMENT)}{/if}
{/snippet}

{#snippet bar(item: FileItem, now: number, shape: string)}
	<span class={shape} role="progressbar" aria-label={says.uploading(item.name)} aria-valuemin="0" aria-valuemax="100" aria-valuenow={now}><i style:--v="{now}%"></i></span>
{/snippet}

{#snippet off(item: FileItem, now?: number, plain = '')}
	<!-- One same button as it goes up and when it ends, so the focus stays on it -->
	<button type="button" class={['t-iconbtn t-file-off', plain]} aria-label={now === undefined ? says.remove(item.name) : says.cancel(item.name)} onclick={() => remove(item)}>
		{#if grid && now !== undefined}<svg class="t-file-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="17" pathLength="48" style:--t-r="{now}%" /></svg>{/if}
		{@render symbol(CLOSE)}
	</button>
{/snippet}

{#snippet adds(shape: string, path: string, text: string)}<label class={['t-file-add', shape]} for="{uid}-file">{@render symbol(path)}<span id="{uid}-add">{text}</span></label>{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={root} class={['t-field t-file', over && 'is-drop']} role="group" aria-labelledby="{uid}-label" {onfocusin} ondragenter={ondragover} {ondragover} {ondragleave} {ondrop}>
	<span class="t-label" id="{uid}-label">{label}</span>
	<input bind:this={input} id="{uid}-file" class="t-vh" type="file" {accept} {multiple} hidden={!free} aria-labelledby="{uid}-label {uid}-add" aria-describedby={wrong || hint ? `${uid}-says` : undefined} {onchange} />
	{#if free && !cell}{@render adds(dropzone ? 't-file-zone' : 't-btn t-btn--secondary', UP, multiple ? says.chooseMany : says.choose)}{/if}
	<div role="status" id="{uid}-says">{#if wrong}<span class="t-help t-help--error">{@render symbol(FAILED)}{wrong}</span>{:else if hint}<span class="t-help">{hint}</span>{/if}</div>
	{#if list.length}
		<ul class={grid ? 't-file-grid' : 't-file-rows'} aria-label={says.chosen}>
			{#each list as item}
				{@const now = going(item)}
				{@const wrong = failed(item)}
				{#if grid}
					{@const url = shown(item)}
					<li class={[now !== undefined && 'is-busy', wrong && 'is-error']}>
						{#if url}{@render photo(url, item.name)}{:else}<span class="t-file-doc">{@render symbol(DOCUMENT)}{@render named(item.name)}</span>{/if}
						{#if now !== undefined}{@render bar(item, now, 't-vh')}{/if}
						{@render off(item, now)}
						{#if wrong && onretry}<button type="button" class="t-iconbtn t-file-retry" aria-label={says.retryFile(item.name)} onclick={() => onretry(item)}>{@render symbol(AGAIN)}</button>{/if}
					</li>
				{:else}
					<li>
						<span class="t-file-lead">{@render lead(item)}</span>
						<span class="t-file-text">
							{@render named(item.name)}
							{#if now !== undefined}
								<small>{@render bar(item, now, 't-file-bar')}{now} %</small>
							{:else if wrong}
								<small class="is-error">{@render symbol(FAILED)}<span>{wrong}</span>{#if onretry}<button type="button" class="t-file-again" aria-label={says.retryFile(item.name)} onclick={() => onretry(item)}>{says.retry}</button>{/if}</small>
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
	<div class={grid ? 't-file-failed' : 't-vh'} role="status">{#each list.filter(failed) as item}<span class="t-help t-help--error">{@render symbol(FAILED)}<span>{told(item)}</span></span>{/each}</div>
</div>
