<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<span class="t-badge" id="free">Free</span>
	<div class="t-row" id="row"><span>Row</span><span class="t-badge">Neutral</span><span class="t-badge t-badge--muted">Muted</span><span class="t-badge t-badge--accent">Accent</span></div>
	<div class="t-group" id="group"><span class="t-badge">Neutral</span></div>
	<div class="t-card" id="card"><span class="t-badge t-badge--muted">Muted</span></div>
	<button type="button" class="t-choice" id="choice"><span class="t-badge">Neutral</span></button>
</div>
