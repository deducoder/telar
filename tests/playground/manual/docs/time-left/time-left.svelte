<script lang="ts">
	import TimeLeft from '../../../../../components/TimeLeft/TimeLeft.svelte';

	const start = [95, 12, 0];
	let left = $state([...start]);
	const until = (minutes: number) => `Quedan ${minutes} min`;
</script>

<div style="display:flex;flex-direction:column;align-items:flex-start;gap:16px">
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		{#each left as minutes, at (at)}
			<TimeLeft {minutes} warnAt={15} label={until} expiredLabel="Terminó" />
		{/each}
	</div>
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		<button type="button" class="t-btn t-btn--text t-btn--small" onclick={() => (left = left.map((minutes) => Math.max(0, minutes - 10)))}>Pasar 10 minutos</button>
		<button type="button" class="t-btn t-btn--text t-btn--small" onclick={() => (left = [...start])}>Empezar de nuevo</button>
	</div>
</div>
