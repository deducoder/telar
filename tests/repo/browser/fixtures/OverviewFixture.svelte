<script lang="ts">
	import Badge from '../../../../components/Badge/Badge.svelte';
	import OverviewCard from '../../../../components/OverviewCard/OverviewCard.svelte';
	import type { Status } from '../../../../components/shared/status';

	// `href` makes the settings of every card a link to that address
	let { theme = 'light', href = '', cancel = '' }: { theme?: string; href?: string; cancel?: string } = $props();
	// What the product heard, and whether it kept the link from going to its page
	let heard = $state(0);
	const settings = (event?: MouseEvent) => {
		heard += 1;
		if (cancel) event?.preventDefault();
	};

	const figures = (people: string, today: string, complete: string) => [
		{ label: 'Personas', value: people },
		{ label: 'Hoy', value: today },
		{ label: 'Completas', value: complete }
	];
	const cards: { id: string; title: string; status: Status; label: string; rule: string; figures?: ReturnType<typeof figures>; note?: string }[] = [
		{ id: 'active', title: 'Proyecto uno', status: 'done', label: 'Activo', rule: 'Revisión semanal', figures: figures('128', '14', '9') },
		{ id: 'paused', title: 'Proyecto uno', status: 'paused', label: 'En pausa', rule: 'Revisión semanal', figures: figures('128', '0', '9') },
		{ id: 'scheduled', title: 'Proyecto uno', status: 'scheduled', label: 'Programado', rule: 'Revisión semanal', note: 'Empieza el lunes 15 de diciembre.' },
		{ id: 'finished', title: 'Proyecto uno', status: 'done', label: 'Terminado', rule: 'Revisión semanal', figures: figures('128', '0', '96') },
		{ id: 'wrap', title: 'Proyecto uno', status: 'done', label: 'Activo', rule: 'Revisión semanal', figures: [{ label: 'Personas', value: '128' }, { label: 'Vistas hoy', value: '14' }, { label: 'Completas esta semana', value: '9' }] },
		{ id: 'rule', title: 'Proyecto uno', status: 'done', label: 'Activo', rule: 'Diez visitas y una revisión con todo el equipo cada lunes por la mañana', figures: figures('128', '14', '9') },
		{ id: 'long', title: 'Proyecto uno con un nombre que ocupa dos líneas', status: 'done', label: 'Activo', rule: 'Revisión cada lunes, una por semana', figures: figures('1,204', '86', '311') }
	];
</script>

<output id="heard" hidden>{heard}</output>
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px">
	{#each cards as card (card.id)}
		<div id={card.id}>
			<OverviewCard title={card.title} rule={card.rule} figures={card.figures} note={card.note} settingsHref={href || undefined} onsettings={settings}>
				{#snippet status()}<Badge plain status={card.status} label={card.label} />{/snippet}
			</OverviewCard>
		</div>
	{/each}
</div>
