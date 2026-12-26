<script lang="ts">
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<div class="t-field">
		<div class="t-label-row">
			<span class="t-label" id="manana">Turno de la mañana</span>
			<button type="button" class="t-btn t-btn--text t-btn--small" aria-label="Quitar turno de la mañana">Quitar</button>
		</div>
		<RangeField labelledby="manana" type="time" start="09:00" end="13:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." />
	</div>
	<div class="t-field">
		<div class="t-label-row">
			<span class="t-label" id="tarde">Turno de la tarde</span>
			<button type="button" class="t-btn t-btn--text t-btn--small" aria-label="Quitar turno de la tarde">Quitar</button>
		</div>
		<RangeField labelledby="tarde" type="time" start="16:00" end="20:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." />
	</div>
</div>
