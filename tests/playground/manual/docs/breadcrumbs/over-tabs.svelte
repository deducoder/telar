<script lang="ts">
	import Breadcrumbs from '../../../../../components/Breadcrumbs/Breadcrumbs.svelte';
	import Tabs from '../../../../../components/Tabs/Tabs.svelte';

	const items = [
		{ label: 'Proyectos', href: '#proyectos' },
		{ label: 'Contratos', href: '#contratos' },
		{ label: 'Mural del centro', href: '#mural' }
	];
	const tabs = [
		{ label: 'Resumen', content: summary },
		{ label: 'Pagos', content: payments }
	];
</script>

{#snippet summary()}
	<dl class="t-dl">
		<div><dt>Empieza</dt><dd>Lunes 4</dd></div>
		<div><dt>Termina</dt><dd>Viernes 15</dd></div>
	</dl>
{/snippet}

{#snippet payments()}
	<dl class="t-dl">
		<div><dt>Anticipo</dt><dd>Pagado</dd></div>
		<div><dt>Saldo</dt><dd>Al entregar</dd></div>
	</dl>
{/snippet}

<div style="display:flex;flex-direction:column;gap:12px">
	<Breadcrumbs {items} label="Dónde estás" />
	<h3 style="margin:0;font:400 28px/36px var(--font-title)">Mural del centro</h3>
	<Tabs label="Detalle del proyecto" {tabs} />
</div>
