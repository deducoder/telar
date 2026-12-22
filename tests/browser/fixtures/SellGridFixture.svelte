<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
</script>

{#snippet add()}
	<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div id="grid" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
		<div class="t-card t-card--photo t-card--sell" id="g1"><span class="t-card-ph"><span class="ph t-img"></span></span><h4 id="g1h">Elemento con nombre largo que pasa de dos renglones y se corta</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span>{@render add()}</div></div>
		<div class="t-card t-card--photo t-card--sell" id="g2"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento dos</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$35</b></span>{@render add()}</div></div>
		<div class="t-card t-card--photo t-card--sell" id="g3"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent">2x1</span></span></span><h4>Elemento tres</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b><s>$60</s></span>{@render add()}</div></div>
		<div class="t-card t-card--photo t-card--sell" id="g4"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--muted">No disponible</span></span></span><h4>Elemento cuatro</h4><div class="t-card-foot-sell"><span class="t-card-price is-off"><b>$25</b></span></div></div>
	</div>
</div>
