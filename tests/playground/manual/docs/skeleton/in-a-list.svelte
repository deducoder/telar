<script lang="ts">
	import Skeleton from '../../../../../components/Skeleton/Skeleton.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let loading = $state(true);
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<Switch label="Cargando" bind:checked={loading} />
	<div class="t-stack" aria-busy={loading}>
		{#each ['Elemento uno', 'Elemento dos', 'Elemento tres'] as name (name)}
			<div class="t-row">
				{#if loading}
					<Skeleton radius="photo" width={48} height={48} style="flex:none" />
					<span>
						<Skeleton shape="line" width="60%" style="margin-block:6px" />
						<small><Skeleton shape="line" width="35%" style="margin-block:3px" /></small>
					</span>
				{:else}
					<span class="ph t-img t-img--thumb"></span>
					<span>{name}<small>Detalle breve</small></span>
				{/if}
			</div>
		{/each}
	</div>
</div>
