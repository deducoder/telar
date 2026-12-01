<script lang="ts">
	import Badge from '../../../../../../components/Badge/Badge.svelte';
</script>

<div class="t-group">
	<div class="t-dl">
		<a class="t-dl-row" href="#"><span>Elemento uno</span><Badge status="running" label="En curso" compact /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
		<a class="t-dl-row" href="#"><span>Elemento dos</span><Badge status="done" label="Hecho" compact /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
		<a class="t-dl-row" href="#"><span>Elemento tres</span><Badge status="attention" label="Requiere atención" compact /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
	</div>
</div>
