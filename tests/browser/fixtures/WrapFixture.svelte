<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const LONG = 'nombre.apellido.segundoapellido.otrapalabramuylarga@ejemplo-de-dominio-muy-largo.example.org';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div class="t-dl">
		<a class="t-dl-row t-dl-row--2" href="#" id="row">
			<span><b>Contacto</b><small id="small">{LONG}</small></span>
		</a>
	</div>
	<footer class="t-foot" id="foot">
		<div class="top">
			<div class="who">
				<span class="brand" id="brand">{LONG}</span>
				<p class="about" id="about">{LONG}</p>
			</div>
		</div>
		<div class="strip">
			<div class="fl"><a href="#t">Términos</a></div>
			<span id="rights">© 2026 {LONG}</span>
		</div>
	</footer>
</div>
