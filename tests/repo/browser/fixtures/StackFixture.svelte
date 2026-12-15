<script lang="ts">
	// A stack of rows and cards between the blocks of the body of a screen: two cards before it and one after
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme}>
	<div class="t-screen">
		<div class="t-screen-body">
			<div class="t-card" id="first">Bloque uno</div>
			<div class="t-card" id="second">Bloque dos</div>
			<div class="t-stack" id="stack">
				<div class="t-row"><span>Elemento uno<small>Detalle breve</small></span></div>
				<a class="t-row" href="#dos"><span>Elemento dos<small>Detalle breve</small></span></a>
				<div class="t-card">Una tarjeta</div>
				<div class="t-row"><span>Elemento tres</span></div>
			</div>
			<div class="t-card" id="last">Bloque tres</div>
		</div>
	</div>
</div>
