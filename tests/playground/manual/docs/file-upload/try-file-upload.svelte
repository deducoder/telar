<script lang="ts">
	import FileUpload, { type FileItem } from '../../../../../components/FileUpload/FileUpload.svelte';

	let { files = [], row = false, ...props }: { files?: FileItem[]; row?: boolean; [prop: string]: any } = $props();
	let refused = $state('');

	function upload(items: FileItem[]) {
		// Your product sends each file and says how far it is. This one only counts
		for (const item of items) {
			item.error = undefined;
			item.progress = 0;
			const timer = setInterval(() => {
				item.progress! += 10;
				if (item.progress! < 100) return;
				clearInterval(timer);
				item.progress = undefined;
			}, 200);
		}
	}
	function select(items: FileItem[]) {
		refused = '';
		upload(items);
	}
</script>

{#if row}
	<div class="t-row">
		<span>{props.label}<small>{refused || files[0]?.error || files[0]?.name || 'Falta'}</small></span>
		<FileUpload {...props} bind:files onselect={select} onreject={(message) => (refused = message)} onretry={(item) => upload([item])} />
	</div>
{:else}
	<FileUpload {...props} bind:files onselect={upload} onretry={(item) => upload([item])} />
{/if}
