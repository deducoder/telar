<script lang="ts">
	import TabBar from '../../../../../components/TabBar/TabBar.svelte';

	let { current = 0, bare = false, ...props }: { current?: number; bare?: boolean; [prop: string]: any } = $props();

	// A tap on the current place goes back to the start of this box, not of the page of the manual
	let content = $state<HTMLElement>();
</script>

{#if bare}
	<TabBar {current} {...props} />
{:else}
	<div style="position:absolute;left:16px;right:16px;bottom:16px" bind:this={content}>
		<TabBar {current} scroller={content} onselect={(index: number) => (current = index)} {...props} />
	</div>
{/if}
