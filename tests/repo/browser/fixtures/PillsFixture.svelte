<script lang="ts">
	let { theme = 'light', count = '3' }: { theme?: string; count?: string } = $props();
	const labels = ['Hoy', 'Mañana', 'Esta semana', 'Después'].slice(0, Number(count));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px">
	<div class="t-pills--fill" id="fill">
		{#each labels as label, i (label)}<button type="button" class="t-pill" aria-pressed={i === 0}>{label}</button>{/each}
	</div>
	<div id="plain" style="display:flex;gap:8px;margin-top:16px">
		{#each labels as label (label)}<button type="button" class="t-pill">{label}</button>{/each}
	</div>
</div>
