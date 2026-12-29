<script lang="ts">
	import Upload from '../../../../../components/Upload/Upload.svelte';

	let { image = undefined, removes = false, ...props }: { image?: string | undefined; removes?: boolean; [prop: string]: any } = $props();
	const show = (file: File) => (image = URL.createObjectURL(file));
	const remove = () => (image = undefined);
</script>

{#if props.name}
	<form onsubmit={(event) => event.preventDefault()}>
		<Upload {image} {...props} onselect={show} />
	</form>
{:else}
	{#if removes}
		<Upload {image} {...props} onselect={show} onremove={remove} />
	{:else}
		<Upload {image} {...props} onselect={show} />
	{/if}
{/if}
