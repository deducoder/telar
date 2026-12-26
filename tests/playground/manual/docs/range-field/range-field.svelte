<script lang="ts">
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';

	let dates = $state({ start: '2026-12-14', end: '2026-12-18' });
	let times = $state({ start: '09:00', end: '13:00' });
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<RangeField label="Vigencia" help="Los días en que se puede usar." type="date" bind:start={dates.start} bind:end={dates.end} startLabel="Inicio" endLabel="Fin" separator="a" error="El fin no puede ir antes del inicio." />
	<span class="t-help">Lo que recibe el producto: {dates.start || 'nada'} y {dates.end || 'nada'}</span>
	<RangeField label="Horario de atención" type="time" step={15} bind:start={times.start} bind:end={times.end} startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." />
	<span class="t-help">Lo que recibe el producto: {times.start || 'nada'} y {times.end || 'nada'}</span>
</div>
