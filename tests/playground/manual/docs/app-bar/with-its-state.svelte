<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import Badge from '../../../../../components/Badge/Badge.svelte';

	const actions = [
		{ label: 'Marcar entregado', icon: 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z', onclick: () => (last = 'Marcar entregado') },
		{ label: 'Compartir', icon: 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z', onclick: () => (last = 'Compartir') },
		{ label: 'Duplicar', icon: 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Z', onclick: () => (last = 'Duplicar') }
	];
	const facts = ['Quién', 'Dónde', 'Cuándo', 'Pago', 'Total', 'Nota', 'Quién lo lleva', 'Quién lo recibe', 'Teléfono', 'Última visita'];
	let last = $state('');
	let box = $state<HTMLElement | undefined>(undefined);
</script>

<div class="box" bind:this={box}>
	<AppBar title="Pedido 1042" subtitle="Hoy a las 10:24" back={{ href: '#pedidos', label: 'Regresar a Pedidos', name: 'Pedidos' }} {actions} sticky scroller={box}>
		{#snippet status()}<Badge label="En curso" status="running" />{/snippet}
	</AppBar>
	<p class="t-help" role="status">{last ? `Tocaste «${last}».` : 'Desplaza el pedido.'}</p>
	<div class="list">
		{#each facts as fact (fact)}<div class="t-row"><span>{fact}</span></div>{/each}
	</div>
</div>

<style>
	/* The box of the manual is the screen: it scrolls like the page. */
	.box{ display:flex;flex-direction:column;gap:20px;box-sizing:border-box;width:100%;height:420px;padding:16px;overflow:auto;background:var(--surface);color:var(--text)}
	.box>:global(*){ flex:none}
	.list{ display:flex;flex-direction:column;gap:8px}
</style>
