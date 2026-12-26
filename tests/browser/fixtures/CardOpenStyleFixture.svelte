<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- A card pressed whole, with the options of its head, and one that is only read -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:358px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	<article class="t-card t-card--open" id="open">
		<div class="t-card-head"><div><h4><a href="#uno" id="link">Mural del centro</a></h4><span>Entrega el 8 de enero</span></div><button type="button" class="t-iconbtn t-iconbtn--plain" id="options" aria-label="Opciones">⋮</button></div>
		<div class="t-card-body"><p id="text">Falta elegir los colores del muro norte.</p></div>
	</article>
	<article class="t-card" id="read">
		<div class="t-card-head"><div><h4>Taller de cerámica</h4></div></div>
		<div class="t-card-body"><p>Quedan 4 lugares.</p></div>
	</article>
</div>
