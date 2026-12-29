<script lang="ts">
	import TabBar from '../../../components/TabBar/TabBar.svelte';

	/** A bar with `count` places, the longest name in the open one, and the number on an icon with one digit and with its limit. */
	let { theme = 'light', count = '5' }: { theme?: string; count?: string } = $props();

	const icon = 'M240-200h120v-240h240v240h120v-360L480-740 240-560v360Zm-80 80v-480l320-240 320 240v480H520v-240h-80v240H160Z';
	const tabs = $derived(['Inicio', 'Pedidos', 'Productos', 'Clientes', 'Negocio'].slice(0, Number(count)).map((label, at) => ({ href: `#${label}`, label, icon, count: [0, 12, 0, 3, 0][at], countLabel: 'Nuevos' })));
</script>

<div class="telar" data-theme={theme} style="padding:16px;background:var(--surface);color:var(--text)">
	<TabBar {tabs} current={2} label="Principal" />
</div>
