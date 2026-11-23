<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<input class="t-input" id="text" type="text" value="Texto" />
	<input class="t-input" id="date" type="date" value="2026-11-22" />
	<div class="t-range">
		<input class="t-input" id="from" type="time" value="09:00" />
		<span>a</span>
		<input class="t-input" id="to" type="time" value="18:00" />
	</div>
</div>
