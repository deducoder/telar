<script lang="ts">
	// Section heads with a button at their right: one titled as a section, one as a page; and the title of a section, to compare
	let { theme = 'light' }: { theme?: string } = $props();
</script>

{#snippet add()}
	<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<section class="t-section">
		<div class="t-sechead" id="section"><h4>Sección uno</h4>{@render add()}</div>
	</section>
	<div class="t-sechead" id="said"><h3>Hoy</h3><span>Hasta las 17:00</span></div>
	<section class="t-section"><h4 id="plain">Sección dos</h4></section>
	<div class="t-sechead" id="page"><h3>Elementos</h3>{@render add()}</div>
</div>
