<script lang="ts">
	import TimeLeft from '../../../../components/TimeLeft/TimeLeft.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const label = (m: number) => `${m} min`;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:16px">
	{#each [['run', 12], ['warn', 4], ['gone', 0]] as [id, m] (id)}
		<div class="t-card t-card--act" id={String(id)}>
			<div class="t-card-head">
				<div><h4>Solicitud 7F3K</h4><span>10:41</span></div>
				<TimeLeft minutes={Number(m)} warnAt={5} {label} expiredLabel="Venció" />
			</div>
		</div>
	{/each}
</div>
