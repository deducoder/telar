<script module lang="ts">
	/** A file of the list: one that a person chose, or one that the product already has. */
	export interface FileItem {
		name: string;
		/** How many bytes it weighs. */
		size?: number;
		/** The address of its picture. Telar gives one to a picture that a person chooses, and it lasts while the piece draws it. */
		image?: string;
		/** What a person chose. One that comes from the server has none, and does not travel with its form. */
		file?: File;
	}

	/** What the piece says. Each one has its words; the product changes the ones it wants. */
	export interface FileTexts {
		choose: string;
		chooseMany: string;
		/** The name of the list, for a screen reader. */
		chosen: string;
		/** The type of a picture, before what it weighs. */
		picture: string;
		remove: (name: string) => string;
		/** Which files did not go in. What is accepted goes after it: it is the `hint`. */
		rejected: (names: string[]) => string;
		/** How many of the ones just chosen did not fit, and how many can there be. */
		over: (left: number, max: number) => string;
	}

	const TEXTS: FileTexts = {
		choose: 'Elegir archivo',
		chooseMany: 'Elegir archivos',
		chosen: 'Archivos elegidos',
		picture: 'Foto',
		remove: (name) => `Quitar ${name}`,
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
		texts?: Partial<FileTexts>;
		/** The files that came in: the product uploads them. */
		onselect?: (items: FileItem[]) => void;
		/** The one that was removed. */
		onremove?: (item: FileItem) => void;
	}

	let { files = $bindable(), label, hint, error, accept, maxBytes = Infinity, multiple = false, max = Infinity, texts, onselect, onremove }: Props = $props();

	const UP = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
	const DOCUMENT = 'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const FAILED = STATUS_SYMBOLS.failed.shapes[0].d!;

	const uid = $props.id();
	const says = $derived({ ...TEXTS, ...texts });
	const list = $derived(files ?? []);

	let root = $state<HTMLElement>();
	let input = $state<HTMLInputElement>();

	/** How many can there be. */
	const most = $derived(multiple ? max : 1);
	const free = $derived(list.length < most);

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

	const about = ({ name, size, file, image }: FileItem) => [(file ? isPicture(file) : image) ? says.picture : ending(name), size === undefined ? '' : weight(size)].filter(Boolean).join(', ');

	function take(chosen: File[]) {
		const [fine, not] = [true, false].map((good) => chosen.filter((file) => accepts(file, accept, maxBytes) === good));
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

	/** The control that has the focus and its place in the list. */
	let at: { control: HTMLElement; place: number } | undefined;
	function onfocusin({ target }: FocusEvent) {
		const control = target as HTMLElement;
		at = { control, place: [...root!.querySelectorAll('li')].findIndex((one) => one.contains(control)) };
	}
	// A control that leaves with the focus gives it to the X that takes its place, to the last one, or to what adds
	$effect(() => {
		void [...list];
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

{#snippet lead(item: FileItem)}
	{@const url = shown(item)}
	{#if url}{#key url}<img class="t-img" src={url} alt="" draggable="false" onerror={() => broken.add(url)} {@attach drawn(url)} />{/key}{:else}{@render symbol(DOCUMENT)}{/if}
{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={root} class="t-field t-file" role="group" aria-labelledby="{uid}-label" {onfocusin}>
	<span class="t-label" id="{uid}-label">{label}</span>
	<input bind:this={input} id="{uid}-file" class="t-vh" type="file" {accept} {multiple} hidden={!free} aria-labelledby="{uid}-label {uid}-add" aria-describedby={wrong || hint ? `${uid}-says` : undefined} {onchange} />
	{#if free}
		<label class="t-btn t-btn--secondary t-file-add" for="{uid}-file">{@render symbol(UP)}<span id="{uid}-add">{multiple ? says.chooseMany : says.choose}</span></label>
	{/if}
	<div role="status" id="{uid}-says">{#if wrong}<span class="t-help t-help--error">{@render symbol(FAILED)}{wrong}</span>{:else if hint}<span class="t-help">{hint}</span>{/if}</div>
	{#if list.length}
		<ul class="t-file-rows" aria-label={says.chosen}>
			{#each list as item}
				<li>
					<span class="t-file-lead">{@render lead(item)}</span>
					<span class="t-file-text">
						{@render named(item.name)}
						<small>{about(item)}</small>
					</span>
					<button type="button" class="t-iconbtn t-iconbtn--plain t-file-off" aria-label={says.remove(item.name)} onclick={() => remove(item)}>{@render symbol(CLOSE)}</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>
