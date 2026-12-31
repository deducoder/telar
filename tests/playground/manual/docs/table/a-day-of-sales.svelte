<script lang="ts">
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';

	const money = (value: number) => `$${value.toLocaleString('es-MX')}`;
	const columns: Column[] = [
		{ key: 'name', label: 'Transacción' },
		{ key: 'at', label: 'Hora', format: (value: Date) => value.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }) },
		{ key: 'pay', label: 'Pago' },
		{ key: 'total', label: 'Monto', type: 'number', format: money },
		{ key: 'state', label: 'Estado', type: 'status' }
	];
	const paid = { status: 'done', label: 'Cobrada' };
	const sales = [
		{ id: 'v1042', name: 'Venta 1042', at: new Date(2026, 11, 30, 9, 12), pay: 'Efectivo', total: 180, state: paid },
		{ id: 'v1043', name: 'Venta 1043', at: new Date(2026, 11, 30, 10, 40), pay: 'Tarjeta', total: 240, state: paid },
		{ id: 'v1044', name: 'Venta 1044', at: new Date(2026, 11, 30, 13, 5), pay: 'Tarjeta', total: 1780, state: { status: 'failed', label: 'Rechazada' } },
		{ id: 'v1045', name: 'Venta 1045', at: new Date(2026, 11, 30, 16, 20), pay: 'Transferencia', total: 950, state: paid }
	];
	const total = $derived(sales.filter((sale) => sale.state === paid).reduce((sum, sale) => sum + sale.total, 0));
</script>

<div class="page">
	<Table kind="group" title="Ventas de hoy" {columns} rows={sales} total={{ label: 'Cobrado', value: money(total) }} href={(sale) => `#${sale.id}`} />
</div>

<style>
	.page{ padding:16px}
</style>
