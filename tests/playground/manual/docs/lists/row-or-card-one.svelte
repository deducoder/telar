<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<div class="t-group">
		<div class="t-dl">
			<a class="t-dl-row" href="#"><span>Se abre en otra pantalla</span><Badge status="scheduled" label="Programado" compact /><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
		</div>
	</div>
	<div class="t-card t-card--act">
		<div class="t-card-head">
			<div><h4>Se trabaja aquí mismo</h4><span><Badge status="attention" label="Requiere atención" plain /><span class="t-card-sub-sep"></span><span>10:41</span></span></div>
		</div>
		<p class="t-card-sum">Un resumen breve de lo que contiene.</p>
	</div>
</div>
