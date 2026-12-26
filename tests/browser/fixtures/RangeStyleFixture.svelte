<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- The classes of a range as a product writes them: amounts with their sign, percentages with theirs, and numbers with nothing -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);box-sizing:border-box;width:100vw;padding:16px">
	<div class="t-range">
		<div class="t-affix"><span class="pre">$</span><input id="money" class="t-input" value="150.00" aria-label="Desde" /></div>
		<span>a</span>
		<div class="t-affix"><input id="percent" class="t-input" value="25" aria-label="Hasta" /><span class="suf">%</span></div>
	</div>
	<div class="t-range">
		<div class="t-affix"><input id="number" class="t-input" value="1,000" aria-label="Desde" /></div>
		<span>a</span>
		<div class="t-affix"><input class="t-input" value="12,500" aria-label="Hasta" /></div>
	</div>
</div>
