<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';

	let { list = true, ...props }: { list?: boolean; [prop: string]: any } = $props();
	let box = $state<HTMLElement | undefined>(undefined);
</script>

<div bind:this={box} style="box-sizing:border-box;height:100%;padding:24px 16px;overflow:auto;background:var(--surface)">
	<AppBar {...props} scroller={box} />
	{#if list}
		<div style="display:flex;flex-direction:column;gap:8px;margin-top:20px">
			{#each { length: 12 } as _, at (at)}<a class="t-row" href="#pedido-{at + 1}">Pedido {1042 - at}</a>{/each}
		</div>
	{/if}
</div>
