<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	void theme;
</script>

<!-- A .telar in each place it can be, each with the pieces that change in dark apart from their tokens: the QR tile and a dialog. Only their styles are read. -->
<p style="margin:8px">Dark only</p>
<div>
<div class="telar" id="own-dark" data-theme="dark"><div class="t-qrtile"></div><div class="t-dialog"></div></div>
<div class="telar" id="own-light" data-theme="light"><div class="t-qrtile"></div><div class="t-dialog"></div></div>
<div data-theme="dark"><div class="telar" id="in-dark"><div class="t-qrtile"></div><div class="t-dialog"></div></div></div>
<div data-theme="light"><div class="telar" id="in-light"><div class="t-qrtile"></div><div class="t-dialog"></div></div></div>
<div data-theme="dark"><div data-theme="light"><div class="telar" id="light-between"><div class="t-qrtile"></div><div class="t-dialog"></div></div></div></div>
<div class="telar" data-theme="dark"><div class="telar" id="nested-in-dark"><div class="t-qrtile"></div><div class="t-dialog"></div></div></div>
<div class="telar" id="alone"><div class="t-qrtile"></div><div class="t-dialog"></div></div>
<div data-theme="dark"><div class="telar" id="own-light-in-dark" data-theme="light"><div class="t-qrtile"></div><div class="t-dialog"></div></div></div>
</div>
