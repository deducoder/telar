<script lang="ts">
	import Badge from '../../../../../../components/Badge/Badge.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<div class="t-group">
		<div class="t-dl">
			<a class="t-dl-row" href="#"><span>Elemento uno</span><Badge status="running" label="En curso" compact /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
			<a class="t-dl-row" href="#"><span>Elemento dos</span><Badge status="done" label="Hecho" compact /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
			<a class="t-dl-row" href="#"><span>Elemento tres</span><Badge status="paused" label="En pausa" compact /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
		</div>
	</div>
	<div class="t-group">
		<div class="t-dl">
			<a class="t-dl-row" href="#"><span>Un solo elemento</span><Badge status="running" label="En curso" /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
		</div>
	</div>
</div>
