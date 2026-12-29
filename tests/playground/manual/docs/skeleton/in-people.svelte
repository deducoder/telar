<script lang="ts">
	import Skeleton from '../../../../../components/Skeleton/Skeleton.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let loading = $state(true);
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<Switch label="Cargando" bind:checked={loading} />
	<div style="display:flex;justify-content:center;gap:8px" aria-busy={loading}>
		{#each ['Persona uno', 'Persona dos', 'Persona tres'] as name (name)}
			<div style="flex:1;max-width:120px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;font:400 15px/22px var(--font-text)">
				{#if loading}
					<Skeleton shape="circle" width={64} />
					<Skeleton shape="line" width="70%" style="margin-block:5px" />
				{:else}
					<span class="t-img" style="width:64px;height:64px;border-radius:var(--radius-pill)"></span>
					<span style="text-align:center">{name}</span>
				{/if}
			</div>
		{/each}
	</div>
</div>
