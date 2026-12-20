<script lang="ts">
	import RangeField from '../../../../components/RangeField/RangeField.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const uid = $props.id();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px;display:flex;flex-direction:column;gap:24px">
	<div class="t-field" id="single">
		<div class="t-label-row"><label class="t-label" for="{uid}-mail">Correo</label><button type="button" class="t-btn t-btn--text t-btn--small" aria-label="Quitar correo">Quitar</button></div>
		<input id="{uid}-mail" class="t-input" type="email" value="hola@ejemplo.com" />
	</div>
	<div class="t-field" id="plain">
		<label class="t-label" for="{uid}-other">Correo</label>
		<input id="{uid}-other" class="t-input" type="email" value="hola@ejemplo.com" />
	</div>
	<div class="t-field" id="range">
		<div class="t-label-row"><span class="t-label">Horario</span><button type="button" class="t-btn t-btn--text t-btn--small" aria-label="Quitar horario">Quitar</button></div>
		<RangeField type="time" start="09:00" end="18:00" startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." />
	</div>
</div>
