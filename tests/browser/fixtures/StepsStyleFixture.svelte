<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- The steps a product, or Tracker, writes by hand with the classes -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:20px">
	<ol class="t-steps" id="names"><li class="done"><span>Recibido</span></li><li class="now"><span>Revisión</span></li><li class="stop"><span>Firma</span></li><li><span>Entrega</span></li></ol>
	<ol class="t-steps t-steps--compact" id="compact"><li class="done"><span>Recibido</span></li><li class="now"><span>Revisión</span></li><li class="stop"><span>Firma</span></li><li><span>Entrega</span></li></ol>
</div>
