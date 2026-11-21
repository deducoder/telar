<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<div class="t-affix" id="suffix" style="width:96px"><input class="t-input" value="20" aria-label="Discount" /><span class="suf">%</span></div>
	<div class="t-affix" id="prefix" style="width:96px"><span class="pre">+$</span><input class="t-input" value="20" aria-label="Amount" /></div>
</div>
