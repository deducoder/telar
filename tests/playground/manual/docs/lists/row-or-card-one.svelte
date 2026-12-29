<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<List label="Elementos">
		<ListItem label="Se abre en otra pantalla" href="#">{#snippet end()}<Badge status="scheduled" label="Programado" compact />{/snippet}</ListItem>
	</List>
	<div class="t-card t-card--act">
		<div class="t-card-head">
			<div><h4>Se trabaja aquí mismo</h4><span><Badge status="attention" label="Requiere atención" plain /><span class="t-card-sub-sep"></span><span>10:41</span></span></div>
		</div>
		<p class="t-card-sum">Un resumen breve de lo que contiene.</p>
	</div>
</div>
