<script lang="ts">
	import RangeField from '../../../../../../components/RangeField/RangeField.svelte';

	const clock = 'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z';
	const uid = $props.id();
	const calendar = 'M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z';
</script>

{#snippet clockIcon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={clock} /></svg>{/snippet}
{#snippet calendarIcon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={calendar} /></svg>{/snippet}

<div style="display:flex;flex-direction:column;gap:20px">
	<div class="t-field" data-range="time">
		<span class="t-label">Horario de atención</span>
		<RangeField type="time" start="09:00" end="18:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." icon={clockIcon} />
	</div>
	<div class="t-field" data-range="date">
		<span class="t-label">Vigencia</span>
		<RangeField type="date" start="2026-12-01" end="2026-12-31" startLabel="Inicio" endLabel="Fin" separator="a" error="El fin no puede ir antes del inicio." icon={calendarIcon} />
	</div>
	<div class="t-field" data-range="reversed">
		<span class="t-label">Vigencia</span>
		<RangeField type="date" start="2026-12-31" end="2026-12-01" startLabel="Inicio" endLabel="Fin" separator="a" error="El fin no puede ir antes del inicio." icon={calendarIcon} submitted />
	</div>
	<div class="t-field" data-range="number">
		<span class="t-label">Cantidad por solicitud</span>
		<RangeField type="number" start="1" end="10" startLabel="Mínimo" endLabel="Máximo" separator="a" error="El máximo no puede ir antes del mínimo." />
	</div>
	<div class="t-field" data-single>
		<label class="t-label" for="{uid}-starts">Empieza</label>
		<div class="t-affix">
			{@render calendarIcon()}
			<input id="{uid}-starts" class="t-input" type="date" value="2026-12-01" />
		</div>
	</div>
	<div style="max-width:288px" data-narrow>
		<div class="t-field" data-range="narrow">
			<span class="t-label">Vigencia</span>
			<RangeField type="date" start="2026-12-01" end="2026-12-31" startLabel="Inicio" endLabel="Fin" separator="a" error="El fin no puede ir antes del inicio." />
		</div>
	</div>
</div>
