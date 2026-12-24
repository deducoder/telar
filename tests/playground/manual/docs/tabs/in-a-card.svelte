<script lang="ts">
	import Tabs from '../../../../../components/Tabs/Tabs.svelte';

	const tabs = [
		{ label: 'Hoy', content: today },
		{ label: 'Semana', content: week },
		{ label: 'Mes', content: month }
	];
</script>

{#snippet today()}
	<dl class="t-dl">
		<div><dt>Taller</dt><dd>2 horas</dd></div>
		<div><dt>Visitas</dt><dd>1</dd></div>
	</dl>
{/snippet}

{#snippet week()}
	<dl class="t-dl">
		<div><dt>Taller</dt><dd>9 horas</dd></div>
		<div><dt>Visitas</dt><dd>3</dd></div>
	</dl>
{/snippet}

{#snippet month()}
	<dl class="t-dl">
		<div><dt>Taller</dt><dd>34 horas</dd></div>
		<div><dt>Visitas</dt><dd>11</dd></div>
	</dl>
{/snippet}

<div class="t-card">
	<h4>Actividad</h4>
	<Tabs label="Periodo" {tabs} />
</div>
