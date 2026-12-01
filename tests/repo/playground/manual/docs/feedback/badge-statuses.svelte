<script lang="ts">
	import Badge from '../../../../../../components/Badge/Badge.svelte';

	const statuses = [
		{ status: 'done', label: 'Hecho', meaning: 'Terminó bien. Success.' },
		{ status: 'running', label: 'En curso', meaning: 'Está pasando ahora. Warning.' },
		{ status: 'waiting', label: 'En espera', meaning: 'Aún no empieza; falta algo o alguien. Muted.' },
		{ status: 'scheduled', label: 'Programado', meaning: 'Empezará solo, en una fecha. Muted.' },
		{ status: 'paused', label: 'En pausa', meaning: 'Alguien lo detuvo y puede reanudarse. Muted.' },
		{ status: 'failed', label: 'Falló', meaning: 'Terminó mal; hay que reintentar o corregir. Danger.' },
		{ status: 'attention', label: 'Requiere atención', meaning: 'Sigue, pero alguien debe revisarlo. Warning.' },
		{ status: 'disabled', label: 'Desactivado', meaning: 'Está apagado; no corre ni cuenta. Muted.' }
	] as const;
</script>

<div style="display:flex;flex-direction:column;gap:8px">
	{#each statuses as one (one.status)}
		<div data-status={one.status} style="display:grid;grid-template-columns:24px 160px 1fr;gap:12px;align-items:center">
			<Badge status={one.status} label={one.label} compact />
			<span><Badge status={one.status} label={one.label} /></span>
			<span class="t-help" data-meaning>{one.meaning}</span>
		</div>
	{/each}
</div>
