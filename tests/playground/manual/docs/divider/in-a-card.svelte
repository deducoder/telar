<script lang="ts">
	import Card from '../../../../../components/Card/Card.svelte';
	import Divider from '../../../../../components/Divider/Divider.svelte';
</script>

<Card title="Elemento uno" detail="Detalle breve">
	<div style="display:flex;flex-direction:column;gap:12px">
		<span>Se creó el 2 de diciembre<br />Cambió hace una hora</span>
		<Divider />
		<span>Lo ven tres personas<br />Lo editan dos</span>
	</div>
</Card>
