<script lang="ts">
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';

	const ends = { startLabel: 'Inicio', endLabel: 'Fin', separator: 'a', error: 'El fin no puede ir antes del inicio.' };
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<RangeField label="Vigencia" type="date" start="2026-12-31" end="2026-12-01" {...ends} submitted />
	<RangeField label="Vigencia de la oferta" type="date" start="2026-12-10" end="2027-01-15" max="2026-12-31" {...ends} invalidText={() => 'Elige un día de 2026.'} submitted />
	<RangeField label="Vacaciones" optional="opcional" help="Vacías, abres todos los días." type="date" start="2026-12-24" end="2026-12-26" {...ends} />
	<RangeField label="Primera vigencia" help="Este dato no se puede cambiar." type="date" start="2026-01-01" end="2026-06-30" {...ends} disabled />
</div>
