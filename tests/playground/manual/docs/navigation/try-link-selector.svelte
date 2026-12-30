<script lang="ts">
	import LinkSelector from '../../../../../components/LinkSelector/LinkSelector.svelte';

	let { current = -1, ...props }: { current?: number; [prop: string]: any } = $props();

	// A tap on the marked link goes back to the start of this box, not of the page of the manual
	let content = $state<HTMLElement>();

	// A product changes of page. Here the link is taken before it leaves, so the example stays in its place
	function go(event: MouseEvent) {
		const link = (event.target as Element).closest('a');
		if (!link) return;
		event.preventDefault();
		current = [...link.parentElement!.querySelectorAll('a')].indexOf(link);
	}
</script>

<div role="presentation" bind:this={content} onclick={go}>
	<LinkSelector {current} scroller={content} {...props} />
</div>
