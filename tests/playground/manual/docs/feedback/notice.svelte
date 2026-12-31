<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Notice from '../../../../../components/Notice/Notice.svelte';

	// A notice that does something in the page, like asking for a permission, waits while it does it.
	let waiting = $state(false);
	function ask() {
		waiting = true;
		setTimeout(() => (waiting = false), 2000);
	}
</script>

<div style="display:flex;flex-direction:column;gap:8px;width:100%">
	<Notice tone="info" title="Cambió el horario" text="Toca para ver las fechas nuevas." href="#notice" />
	<Notice tone="info" title="Activa las notificaciones" text="Te avisamos cuando tu pedido esté listo." onactivate={ask} busy={waiting} busyLabel="Activando…" />
	<List label="Mis pedidos">
		<ListItem label="Pedido A-1042" detail="En preparación" />
		<ListItem label="Pedido A-1043" detail="Recibido" />
	</List>
</div>
