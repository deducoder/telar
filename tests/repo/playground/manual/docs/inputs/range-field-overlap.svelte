<script lang="ts">
	import RangeField from '../../../../../../components/RangeField/RangeField.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<div class="t-field">
		<span class="t-label">Turno de la mañana</span>
		<RangeField type="time" start="09:00" end="13:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." startName="manana-desde" endName="manana-hasta" />
	</div>
	<div class="t-field">
		<span class="t-label">Turno de la tarde</span>
		<RangeField type="time" start="12:00" end="18:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." invalid="Se encima con el turno de la mañana, que termina a las 13:00." startName="tarde-desde" endName="tarde-hasta" />
	</div>
</div>
