<script lang="ts">
	import Badge from '../../../../../../components/Badge/Badge.svelte';
</script>

<div class="t-group">
	<div class="t-dl">
		<button type="button" class="t-dl-row">Horario<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></button>
		<button type="button" class="t-dl-row">Moneda<span class="v">MXN</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></button>
		<button type="button" class="t-dl-row"><span>Programa</span><Badge status="paused" label="En pausa" plain /><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></button>
		<button type="button" class="t-dl-row t-dl-row--2"><span><b>Avisos</b><small>Qué te llega y cuándo</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></button>
	</div>
</div>
