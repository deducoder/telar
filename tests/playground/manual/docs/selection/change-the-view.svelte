<script lang="ts">
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	const albums = ['Playa', 'Montaña', 'Ciudad', 'Familia'];
	let view = $state('list');
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<OptionGroup
		label="Vista"
		options={[
			{ value: 'list', label: 'Lista' },
			{ value: 'grid', label: 'Cuadrícula' }
		]}
		bind:value={view}
	/>
	{#if view === 'list'}
		<div class="t-group">
			{#each albums as album (album)}<div class="t-line"><span>{album}</span></div>{/each}
		</div>
	{:else}
		<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
			{#each albums as album (album)}<div class="t-card">{album}</div>{/each}
		</div>
	{/if}
</div>
