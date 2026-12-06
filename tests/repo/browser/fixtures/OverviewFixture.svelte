<script lang="ts">
	import Badge from '../../../../components/Badge/Badge.svelte';
	import type { Status } from '../../../../components/shared/status';

	let { theme = 'light' }: { theme?: string } = $props();

	const TUNE = 'M440-120v-240h80v80h320v80H520v80h-80Zm-320-80v-80h240v80H120Zm160-160v-80H120v-80h160v-80h80v240h-80Zm160-80v-80h400v80H440Zm160-160v-240h80v80h160v80H680v80h-80Zm-480-80v-80h400v80H120Z';

	const cards: { id: string; title: string; status: Status; label: string; rule: string; figures?: [string, string][]; note?: string }[] = [
		{ id: 'active', title: 'Proyecto uno', status: 'done', label: 'Activo', rule: 'Revisión semanal', figures: [['Personas', '128'], ['Hoy', '14'], ['Completas', '9']] },
		{ id: 'paused', title: 'Proyecto uno', status: 'paused', label: 'En pausa', rule: 'Revisión semanal', figures: [['Personas', '128'], ['Hoy', '0'], ['Completas', '9']] },
		{ id: 'scheduled', title: 'Proyecto uno', status: 'scheduled', label: 'Programado', rule: 'Revisión semanal', note: 'Empieza el lunes 15 de diciembre.' },
		{ id: 'finished', title: 'Proyecto uno', status: 'done', label: 'Terminado', rule: 'Revisión semanal', figures: [['Personas', '128'], ['Hoy', '0'], ['Completas', '96']] },
		{ id: 'long', title: 'Proyecto uno con un nombre que ocupa dos líneas', status: 'done', label: 'Activo', rule: 'Revisión cada lunes, una por semana', figures: [['Personas', '1,204'], ['Hoy', '86'], ['Completas', '311']] }
	];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px">
	{#each cards as card (card.id)}
		<article class="t-card t-card--act t-card--overview" id={card.id}>
			<div class="t-card-head">
				<div>
					<h4>{card.title}</h4>
					<span><Badge plain status={card.status} label={card.label} /><span>· {card.rule}</span></span>
				</div>
				<button class="t-iconbtn t-iconbtn--plain" type="button" aria-label="Ajustes"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={TUNE} /></svg></button>
			</div>
			{#if card.figures}
				<dl class="t-figs">
					{#each card.figures as [label, value] (label)}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}
				</dl>
			{:else}
				<p class="t-card-sum">{card.note}</p>
			{/if}
		</article>
	{/each}
</div>
