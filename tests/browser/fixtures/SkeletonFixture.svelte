<script lang="ts">
	import Skeleton from '../../../components/Skeleton/Skeleton.svelte';

	const SHAPES = ['rectangle', 'line', 'pill', 'circle'] as const;
	const RADII = ['card', 'photo', 'inner', 'block'] as const;

	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	<div id="shapes" aria-busy="true" style="display:flex;flex-direction:column;gap:16px">
		{#each SHAPES as shape (shape)}
			<!-- Each shape next to the same one written by hand with the classes -->
			<Skeleton id={shape} {shape} height={shape === 'line' ? undefined : 96} />
			<span id="{shape}-class" class={['t-skel', shape !== 'rectangle' && `t-skel--${shape}`]} style={shape === 'line' ? undefined : 'height:96px'}></span>
		{/each}
		{#each RADII as radius (radius)}
			<!-- By hand, the corners are the same variable in the style -->
			<Skeleton id={radius} {radius} height={96} />
			<span id="{radius}-class" class="t-skel" style="height:96px;border-radius:var(--radius-{radius})"></span>
		{/each}
		<Skeleton id="sized" shape="line" width="60%" />
		<Skeleton id="square" width={48} height="3rem" />
	</div>
	<div id="row" style="display:flex;gap:8px;height:100px">
		<Skeleton id="row-width" shape="circle" width={48} />
		<Skeleton id="row-height" shape="circle" height="3rem" />
		<Skeleton id="row-share" shape="circle" width="20%" />
		<span style="flex:1;min-width:400px">Persona uno</span>
	</div>
	<div id="column" style="display:flex;flex-direction:column;align-items:stretch;gap:8px">
		<Skeleton id="column-width" shape="circle" width="20%" />
		<Skeleton id="column-height" shape="circle" height={48} />
	</div>
</div>
