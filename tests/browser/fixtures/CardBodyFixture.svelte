<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- The content of a card: loose text, paragraphs and a piece with its own letters -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:358px;box-sizing:border-box;font:400 13px/18px serif">
	<article class="t-card" id="card">
		<div class="t-card-head"><div><h4>Taller de cerámica</h4><span id="detail">Sábados, 10:00</span></div></div>
		<div class="t-card-body" id="body">Quedan 4 lugares.<p id="first">Trae tu delantal.</p><p id="second">El barro lo ponemos aquí.</p><p class="t-help" id="help">Se paga al llegar.</p></div>
		<div class="t-card-foot" id="foot"><button type="button" class="t-btn t-btn--secondary">Apartar lugar</button></div>
	</article>
</div>
