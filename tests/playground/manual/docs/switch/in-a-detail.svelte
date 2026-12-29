<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let checked = $state(true);
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
		<b style="font:500 18px/26px var(--font-text)">Resumen semanal</b>
		<Badge label={checked ? 'Activo' : 'En pausa'} status={checked ? 'running' : 'paused'} plain />
	</div>
	<div class="t-group">
		<Switch label="Enviar el resumen" detail="Cada lunes por la mañana." bind:checked />
	</div>
</div>
