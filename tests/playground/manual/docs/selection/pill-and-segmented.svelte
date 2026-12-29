<script lang="ts">
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	let vista = $state('dia');
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
		<button class="t-pill" aria-pressed="true">Todos</button>
		<button class="t-pill" aria-pressed="false">Recientes</button>
		<button class="t-pill is-hover" aria-pressed="false">Hover</button>
		<button class="t-pill" aria-pressed="false" disabled>Disabled</button>
	</div>
	<OptionGroup
		label="Vista"
		bind:value={vista}
		options={[
			{ value: 'dia', label: 'Día' },
			{ value: 'semana', label: 'Semana' },
			{ value: 'mes', label: 'Mes' }
		]}
	/>
</div>
