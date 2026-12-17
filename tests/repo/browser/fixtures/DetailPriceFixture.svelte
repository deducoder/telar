<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px;display:flex;flex-direction:column;gap:32px">
	<p class="t-detail-price" id="alone"><b>$17.60</b></p>
	<p class="t-detail-price" id="discount"><b>$17.60</b><s>$22.00</s><span class="t-badge t-badge--accent">−20%</span></p>
	<div style="width:220px"><p class="t-detail-price" id="narrow"><b>$1,217.60</b><s>$1,522.00</s><span class="t-badge t-badge--accent">−20%</span></p></div>
</div>
