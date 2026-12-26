<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- A page that declares no font, neither on its body nor on the root of Telar: what is in a piece shows the letter the piece declares -->
<div class="telar" data-theme={theme} style="padding:16px">
	<div class="t-affix t-affix--end"><input class="t-input" aria-label="Código" /><button type="button" id="field-button" class="t-fieldbtn">Ver</button></div>
	<footer class="t-foot" id="foot">
		<div class="top"><div class="who"><b id="foot-name">Espacio Uno</b><span id="foot-phrase">Una frase corta que presenta el lugar</span></div></div>
	</footer>
	<div class="t-tiles">
		<button type="button" class="t-tile" id="tile-button"><b id="figure-button">Ag</b><span>Sobria</span></button>
		<label class="t-tile" id="tile-label"><input type="radio" name="tile" /><b id="figure-label">Ag</b><span>Sobria</span></label>
	</div>
</div>
