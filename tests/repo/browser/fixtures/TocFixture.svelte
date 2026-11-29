<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const LIST = 'M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z';
	const CHEVRON = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	<nav class="t-toc" id="rail" aria-label="En esta página">
		<span class="t-toc-h">En esta página</span>
		<a href="#uno">Uno</a>
		<a href="#dos" class="t-toc-sub">Dos</a>
		<a href="#tres" aria-current="true">Tres</a>
	</nav>
	<nav class="t-toc t-toc--sheet" id="sheet" aria-label="En esta página">
		<a href="#uno">Uno</a>
		<a href="#dos" class="t-toc-sub">Dos</a>
		<a href="#tres" aria-current="true">Tres</a>
	</nav>
	<button type="button" class="t-tocrow" id="row" aria-haspopup="dialog">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={LIST} /></svg>
		<span>En esta página<b>Tres</b></span>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
	</button>
</div>
