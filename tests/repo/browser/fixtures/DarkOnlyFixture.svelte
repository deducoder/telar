<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	void theme;
</script>

<!-- A .telar in each place it can be, each with the pieces that change in dark apart from their tokens: the QR tile, a dialog, a sheet and the primary at the bottom of a scrolled flow. Only their styles are read. -->
<p style="margin:8px">Dark only</p>
<div>
<div class="telar" id="own-dark" data-theme="dark"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div>
<div class="telar" id="own-light" data-theme="light"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div>
<div data-theme="dark"><div class="telar" id="in-dark"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div></div>
<div data-theme="light"><div class="telar" id="in-light"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div></div>
<div data-theme="dark"><div data-theme="light"><div class="telar" id="light-between"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div></div></div>
<div class="telar" data-theme="dark"><div class="telar" id="nested-in-dark"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div></div>
<div class="telar" id="alone"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div>
<div data-theme="dark"><div class="telar" id="own-light-in-dark" data-theme="light"><div class="t-qrtile"></div><div class="t-dialog"></div><div class="t-sheet"></div><div class="t-flowscreen is-scrolled"><div class="t-flow-bottom"><button type="button" class="t-btn t-btn--primary">Seguir</button></div></div></div></div>
</div>
