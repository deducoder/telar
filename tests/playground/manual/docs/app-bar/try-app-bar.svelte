<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import Badge from '../../../../../components/Badge/Badge.svelte';

	let { list = true, mark = false, ...props }: { list?: boolean; mark?: boolean; [prop: string]: any } = $props();
	let box = $state<HTMLElement | undefined>(undefined);
</script>

<div bind:this={box} style="box-sizing:border-box;height:100%;padding:24px 16px;overflow:auto;background:var(--surface)">
	{#if mark}
		<AppBar {...props} scroller={box}>
			{#snippet status()}<Badge label="En curso" status="running" />{/snippet}
		</AppBar>
	{:else}
		<AppBar {...props} scroller={box} />
	{/if}
	{#if list}
		<div style="display:flex;flex-direction:column;gap:8px;margin-top:20px">
			{#each { length: 12 } as _, at (at)}<a class="t-row" href="#pedido-{at + 1}">Pedido {1042 - at}</a>{/each}
		</div>
	{/if}
</div>
