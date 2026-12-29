<script lang="ts">
	import { untrack } from 'svelte';
	import FileUpload, { type FileItem } from '../../../components/FileUpload/FileUpload.svelte';

	/** `given` is what the product passes, as JSON, `start` the list it starts with, `wide` the room it has and `keeps` that the product does not bind its list. Something follows it, as in a product. */
	let { theme = 'light', given = '{}', start = '', wide = '328', keeps = '', retries = '', action = '/send' }: { theme?: string; given?: string; start?: string; wide?: string; keeps?: string; retries?: string; action?: string } = $props();
	let props = $state(untrack(() => ({ label: 'Documentos', hint: 'PDF o foto, hasta 5 MB cada uno.', accept: 'application/pdf,image/*', maxBytes: 5_000_000, ...JSON.parse(given) })));
	let files = $state<FileItem[] | undefined>(untrack(() => (start ? JSON.parse(start) : undefined)));
	let there = $state(true);
	const heard: string[] = $state([]);
	const say = (event: string) => (what: FileItem | FileItem[]) => void heard.push(`${event}: ${[what].flat().map(({ name }) => name).join(', ')}`);
	/** What the form would send at the moment the product hears what was chosen. */
	let sends = $state('');
	const select = (all: FileItem[]) => {
		sends = new FormData(document.querySelector('form')!).getAll(props.name).map((one) => (one as File).name).join(', ');
		say('select')(all);
	};
	const retry = $derived(retries ? { onretry: say('retry') } : {});
	/** The product changes what it passes (`change`), one of the list (`item`), the list (`put`) or whether the piece is there (`show`). */
	$effect(() => {
		Object.assign(window, {
			change: (next: Record<string, unknown>) => void Object.assign(props, next),
			item: (place: number, next: Partial<FileItem>) => void Object.assign(files![place], next),
			put: (next: FileItem[]) => void (files = next),
			show: (next: boolean) => void (there = next),
			list: () => $state.snapshot(files ?? []).map(({ file, ...rest }) => ({ ...rest, file: !!file }))
		});
	});
</script>

<div class="telar" data-theme={theme} data-heard={heard.join(' | ')} data-sends={sends} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form id="form" method="post" {action} enctype="multipart/form-data" style="width:{wide}px">
		{#if there}
			{#if keeps}
				<FileUpload {...props} {files} {...retry} onselect={select} onreject={(message) => heard.push(`reject: ${message}`)} onremove={say('remove')} />
			{:else}
				<FileUpload {...props} bind:files {...retry} onselect={select} onreject={(message) => heard.push(`reject: ${message}`)} onremove={say('remove')} />
			{/if}
		{/if}
		<p id="after">Lo que sigue</p>
		<button id="send">Enviar</button>
	</form>
</div>
