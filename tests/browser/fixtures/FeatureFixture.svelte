<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
</script>

{#snippet add()}
	<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar" id="fb"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div id="screen" style="display:flex;gap:16px">
		<div class="t-card t-card--photo t-card--sell t-card--feature" id="f"><span class="t-card-ph"><span class="ph t-img"></span></span><h4 id="fn">Elemento destacado con un nombre tan largo que no cabe en un solo renglón</h4><p class="t-card-desc" id="fd">Descripción del elemento destacado que es bastante larga y ocupa más de un renglón de la tarjeta</p><div class="t-card-foot-sell" id="ff"><span class="t-card-price" id="fp"><b>$48</b></span>{@render add()}</div></div>
		<div class="t-card t-card--photo t-card--sell" id="g" style="width:150px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4 id="gn">Elemento de la cuadrícula con un nombre largo que ocupa dos renglones</h4><div class="t-card-foot-sell" id="gf"><span class="t-card-price"><b>$18</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar" id="gb"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div>
	</div>
</div>
