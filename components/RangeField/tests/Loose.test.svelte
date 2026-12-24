<script lang="ts">
	import RangeField from '../RangeField.svelte';

	/** Two periods as a product of v0.14.0 writes them: with texts, and with their name in a `t-field` of its own. */
	let { startsOn = '2026-12-14', endsOn = '2026-12-18', opens = '09:00', closes = '13:00', wrong }: { startsOn?: string; endsOn?: string; opens?: string; closes?: string; wrong?: string } = $props();
	// svelte-ignore state_referenced_locally
	let ends = $state({ startsOn, endsOn, opens, closes });
</script>

<form>
	<div class="t-field">
		<span class="t-label" id="dates-label">Vigencia</span>
		<RangeField type="date" bind:start={ends.startsOn} bind:end={ends.endsOn} startLabel="Desde" endLabel="Hasta" separator="a" error="El fin no puede ir antes del inicio." invalid={wrong} startName="starts_on" endName="ends_on" />
	</div>
	<div class="t-field">
		<div class="t-label-row">
			<span class="t-label">Turno 1</span>
			<button type="button" class="t-btn t-btn--text" aria-label="Quitar turno 1">Quitar</button>
		</div>
		<RangeField type="time" bind:start={ends.opens} bind:end={ends.closes} startLabel="Abre" endLabel="Cierra" separator="a" error="La hora final no puede ir antes de la inicial." startName="opens_at" endName="closes_at" />
	</div>
	<output>{JSON.stringify(ends)}</output>
</form>
