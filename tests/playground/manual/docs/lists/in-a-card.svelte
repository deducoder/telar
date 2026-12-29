<script lang="ts">
	import Card from '../../../../../components/Card/Card.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<Card title="Pedido">
	<List label="Datos del pedido" plain>
		<ListItem label="Folio" value="A-1042" />
		<ListItem label="Fecha" value="12 de enero" />
		<ListItem label="Pago" value="Tarjeta" />
	</List>
</Card>
