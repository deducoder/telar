<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;flex-direction:column;gap:24px">
	<nav class="t-sidenav" aria-label="Side">
		<a id="side" href="#side">Home</a>
		<a id="side-current" href="#side-current" aria-current="page">Requests</a>
		<a id="side-quiet" href="#side-quiet" data-quiet>Agenda</a>
	</nav>
	<nav class="t-toc" aria-label="List">
		<a id="toc" href="#toc">Variants</a>
		<a id="toc-current" href="#toc-current" aria-current="true">States</a>
		<a id="toc-quiet" href="#toc-quiet" data-quiet>Sizes</a>
	</nav>
	<nav class="t-toc t-toc--sheet" aria-label="Sheet">
		<a id="sheet" href="#sheet">Variants</a>
		<a id="sheet-current" href="#sheet-current" aria-current="true">States</a>
	</nav>
	<nav class="t-tocbar" aria-label="Bar">
		<div class="t-toc t-tocbar-list" style="position:static">
			<a id="bar" href="#bar">Variants</a>
			<a id="bar-current" href="#bar-current" aria-current="true">States</a>
		</div>
	</nav>
	<a id="tracker" class="t-tracker" href="#tracker">In progress</a>
	<a id="tracker-ready" class="t-tracker is-ready" href="#tracker-ready">Ready</a>
	<a id="tracker-quiet" class="t-tracker" href="#tracker-quiet" data-quiet>Quiet</a>
	<div class="t-wrows" style="--t-cols:1fr">
		<a id="wide" class="t-wrow" href="#wide">One</a>
		<a id="wide-current" class="t-wrow" href="#wide-current" aria-current="true">Two</a>
		<a id="wide-quiet" class="t-wrow" href="#wide-quiet" data-quiet>Three</a>
	</div>
</div>
