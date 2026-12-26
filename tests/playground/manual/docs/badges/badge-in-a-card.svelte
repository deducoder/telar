<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:12px">
	<div class="t-card t-card--act">
		<div class="t-card-head">
			<div><h4>Primer elemento con un título que usa todo el ancho</h4><span><Badge status="running" label="En curso" plain /><span class="t-card-sub-sep"></span><span>10:41</span></span></div>
		</div>
		<p class="t-card-sum">Se trabaja aquí mismo.</p>
	</div>
	<div class="t-card t-card--act">
		<div class="t-card-head">
			<div><h4>Segundo elemento</h4><span><Badge status="attention" label="Requiere atención" plain /><span class="t-card-sub-sep"></span><span>10:38</span></span></div>
		</div>
		<p class="t-card-sum">Cada uno, su propia tarjeta.</p>
	</div>
</div>
