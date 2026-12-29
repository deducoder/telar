<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<List label="Ajustes">
	<ListItem label="Horario" onclick={() => {}} />
	<ListItem label="Moneda" value="MXN" onclick={() => {}} />
	<ListItem label="Programa" onclick={() => {}}>{#snippet end()}<Badge status="paused" label="En pausa" plain />{/snippet}</ListItem>
	<ListItem label="Avisos" detail="Qué te llega y cuándo" onclick={() => {}} />
</List>
