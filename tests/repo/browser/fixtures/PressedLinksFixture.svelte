<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;flex-direction:column;gap:24px">
	<nav class="t-sidenav" aria-label="Side">
		<a id="side" href="#side">Home</a>
		<a id="side-current" href="#side-current" aria-current="page">Requests</a>
		<a id="side-quiet" href="#side-quiet" data-quiet>Agenda</a>
	</nav>
</div>
