<script lang="ts">
	import Badge from '../../../../components/Badge/Badge.svelte';
	let { theme = 'light' }: { theme?: string } = $props();
	const ARROW = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

{#snippet arrow()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="t-group">
		<div class="t-dl">
			<a class="t-dl-row" id="plain" href="#a">Horario{@render arrow()}</a>
			<a class="t-dl-row" id="value" href="#b">Moneda<span class="v">MXN</span>{@render arrow()}</a>
			<a class="t-dl-row" id="status" href="#c"><span>Programa</span><Badge status="paused" label="En pausa" plain />{@render arrow()}</a>
			<a class="t-dl-row t-dl-row--2" id="two" href="#d"><span><b>Avisos</b><small>Qué te llega y cuándo</small></span>{@render arrow()}</a>
		</div>
	</div>
</div>
