<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div id="screen" style="display:flex;flex-direction:column;gap:16px">
		<div class="t-sechead" id="head"><h3>Por tiempo limitado</h3><span id="until">Hasta las 17:00</span></div>
		<div class="t-card t-card--photo t-card--sell t-card--wide" id="w"><span class="t-card-ph"><span class="ph t-img"></span></span><h4 id="wn">Elemento destacado con un nombre tan largo que no cabe en una sola línea de la tarjeta</h4><p class="t-card-desc" id="wd">Descripción del elemento que es bastante larga y que ocupa más de dos renglones de la tarjeta ancha, así que se corta al llegar al segundo renglón con puntos suspensivos y nada más.</p><div class="t-card-foot-sell" id="wf"><span class="t-card-price" id="wp"><b>$95</b></span><button type="button" class="t-btn t-btn--primary t-btn--small" id="wb">Agregar</button></div></div>
		<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
			<div class="t-card t-card--photo t-card--sell" id="s1"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento uno</h4><p class="t-card-desc" id="s1d">Descripción del elemento que es bastante larga y ocupa más de una línea de la tarjeta de la cuadrícula</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span></div></div>
			<div class="t-card t-card--photo t-card--sell" id="s2"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento dos</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$35</b></span></div></div>
		</div>
	</div>
</div>
