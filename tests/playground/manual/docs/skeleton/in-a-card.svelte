<script lang="ts">
	import Skeleton from '../../../../../components/Skeleton/Skeleton.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let loading = $state(true);
</script>

<div style="display:flex;flex-direction:column;gap:16px;width:min(100%,240px);margin-inline:auto">
	<Switch label="Cargando" bind:checked={loading} />
	<div aria-busy={loading}>
		<div class="t-card t-card--photo">
			{#if loading}
				<Skeleton radius="inner" style="aspect-ratio:4/3" />
				<Skeleton shape="line" width="60%" style="margin:20px 14px 6px" />
				<Skeleton shape="line" width="40%" style="margin:6px 14px 4px" />
			{:else}
				<span class="ph t-img"></span>
				<h4>Elemento uno</h4>
				<p>Detalle breve</p>
			{/if}
		</div>
	</div>
</div>
