<script lang="ts">
	// Data rows that are not links, written as div, next to link rows and a row of terms and values
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="t-group">
		<div class="t-dl">
			<a class="t-dl-row" id="link1" href="#a">Uno</a>
			<a class="t-dl-row" id="link2" href="#b">Dos</a>
		</div>
	</div>
	<div class="t-group">
		<div class="t-dl">
			<div class="t-dl-row" id="div1"><span>Uno</span></div>
			<div class="t-dl-row" id="div2"><span>Dos</span></div>
			<div class="t-dl-row t-dl-row--2" id="div3"><span><b>Tres</b><small>Breve</small></span></div>
		</div>
	</div>
	<div class="t-group">
		<dl class="t-dl"><div id="term1"><dt>Detalle</dt><dd>$1</dd></div><div id="term2"><dt>Total</dt><dd>$2</dd></div></dl>
	</div>
</div>
