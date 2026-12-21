<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;gap:24px">
	<input type="checkbox" role="switch" class="t-switch" id="off" aria-label="Off" />
	<input type="checkbox" role="switch" class="t-switch" id="on" aria-label="On" checked />
	<input type="checkbox" role="switch" class="t-switch" id="blocked" aria-label="Blocked" disabled />
</div>
