<script lang="ts">
	// An icon button and a pill written as links, out of the pills that follow the page
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px">
	<a class="t-iconbtn" id="icon" href="#a" aria-label="Volver">‹</a>
	<div class="t-pills--scroll"><a class="t-pill" id="pill" href="#b">Sección uno</a><button class="t-pill" type="button">Sección dos</button></div>
</div>
