<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<List label="Elementos">
	<ListItem label="Elemento uno" href="#">{#snippet end()}<Badge status="running" label="En curso" compact />{/snippet}</ListItem>
	<ListItem label="Elemento dos" href="#">{#snippet end()}<Badge status="done" label="Hecho" compact />{/snippet}</ListItem>
	<ListItem label="Elemento tres" href="#">{#snippet end()}<Badge status="attention" label="Requiere atención" compact />{/snippet}</ListItem>
</List>
