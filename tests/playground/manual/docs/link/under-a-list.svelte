<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Link from '../../../../../components/Link/Link.svelte';
</script>

<div style="display:flex;flex-direction:column;align-items:flex-start;gap:8px">
	<div class="t-group" style="align-self:stretch">
		<div class="t-line"><span>Pedido 104<small>Hoy, 10:20</small></span><Badge status="done" label="Entregado" compact /></div>
		<div class="t-line"><span>Pedido 103<small>Ayer, 18:45</small></span><Badge status="done" label="Entregado" compact /></div>
	</div>
	<Link href="#pedidos">Ver todos los pedidos</Link>
</div>
