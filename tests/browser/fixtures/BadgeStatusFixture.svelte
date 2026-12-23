<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	let { theme = 'light' }: { theme?: string } = $props();
	const STATUSES = ['done', 'running', 'waiting', 'scheduled', 'paused', 'failed', 'attention', 'disabled'] as const;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<div style="display:flex;gap:12px;align-items:center"><span id="compact"><Badge status="done" label="Hecho" compact /></span><span id="full"><Badge status="done" label="Hecho" /></span></div>
	<div style="display:flex;gap:12px;align-items:center"><span id="said"><Badge status="running" label="Abierto" role="status" /></span><span id="silent"><Badge status="running" label="Abierto" /></span><span id="timed"><Badge tone="neutral" label="04:59" role="timer" /></span><span id="untimed"><Badge tone="neutral" label="04:59" /></span></div>
	<div id="strokes" style="display:flex;flex-wrap:wrap;gap:8px">
		{#each STATUSES as status (status)}<Badge {status} label={status} />{/each}
	</div>
	<div id="labels" style="display:flex;gap:8px">
		{#each ['neutral', 'accent', 'draft'] as const as tone (tone)}<Badge {tone} label={tone} />{/each}
	</div>
	<div class="t-group"><div class="t-dl"><a class="t-dl-row" id="row" href="#"><span>Programa</span><Badge status="paused" label="En pausa" compact /><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div>
</div>
