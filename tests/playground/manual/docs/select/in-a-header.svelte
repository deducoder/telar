<script lang="ts">
	import Select from '../../../../../components/Select/Select.svelte';

	let when = $state<string | null>('month');
</script>

<div style="display:flex;align-items:center;gap:8px">
	<b style="flex:1;font:500 18px/26px var(--font-text)">Ventas</b>
	<Select
		compact
		align="end"
		label="Periodo"
		options={[
			{ value: 'today', label: 'Hoy' },
			{ value: 'week', label: 'Esta semana' },
			{ value: 'month', label: 'Este mes' },
			{ value: 'year', label: 'Este año' }
		]}
		bind:value={when}
	/>
</div>
