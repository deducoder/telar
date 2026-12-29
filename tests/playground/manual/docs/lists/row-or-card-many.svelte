<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<List label="Elementos">
		<ListItem label="Elemento uno" href="#">{#snippet end()}<Badge status="done" label="Hecho" compact />{/snippet}</ListItem>
		<ListItem label="Elemento dos" href="#">{#snippet end()}<Badge status="paused" label="En pausa" compact />{/snippet}</ListItem>
		<ListItem label="Elemento tres" href="#">{#snippet end()}<Badge status="failed" label="Falló" compact />{/snippet}</ListItem>
	</List>
	<div class="t-card t-card--act">
		<div class="t-card-head"><div><h4>Primer elemento</h4><span><Badge status="running" label="En curso" plain /></span></div></div>
		<p class="t-card-sum">Se trabaja aquí mismo.</p>
	</div>
	<div class="t-card t-card--act">
		<div class="t-card-head"><div><h4>Segundo elemento</h4><span><Badge status="attention" label="Requiere atención" plain /></span></div></div>
		<p class="t-card-sum">Cada uno, su propia tarjeta.</p>
	</div>
</div>
