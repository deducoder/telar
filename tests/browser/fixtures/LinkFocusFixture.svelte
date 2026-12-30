<script lang="ts">
	// Links with words right next to them, and links alone in one line and in more
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:24px;box-sizing:border-box">
	<div style="display:grid;justify-items:start;gap:24px;width:300px;font:400 16px/24px var(--font-text)">
		<p id="signs" style="margin:0">Lee (<a class="t-link t-link--inline" href="#signs">las condiciones</a>), por favor.</p>
		<p id="letters" style="margin:0">Lee n<a class="t-link t-link--inline" href="#letters">las condiciones</a>n, por favor.</p>
		<p id="small" style="margin:0;font:400 13px/18px var(--font-text)">Lee (<a class="t-link t-link--inline" href="#small">las condiciones</a>), por favor.</p>
		<p id="lines" style="margin:0;width:170px">Lee (<a class="t-link t-link--inline" href="#lines">las condiciones del servicio</a>), por favor.</p>
		<a class="t-link" id="one" href="#one">Ver los pedidos</a>
		<a class="t-link" id="icon" href="#icon"><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg>Ver los pedidos</a>
		<a class="t-link" id="two" href="#two" style="width:150px">Ver los pedidos de esta semana</a>
		<a class="t-link" id="three" href="#three" style="width:110px">Ver los pedidos de esta semana</a>
		<div style="display:flex;height:72px"><a class="t-link" id="tall" href="#tall">Ver los pedidos</a></div>
		<div class="t-minifoot"><span class="fl"><a id="foot-one" href="#foot-one">Privacidad</a><a id="foot-two" href="#foot-two" style="width:110px">Condiciones de uso y de venta</a></span></div>
		<div class="t-minifoot"><p id="mini" style="margin:0">Lee (<a class="t-link t-link--inline" href="#mini">las condiciones</a>), por favor.</p></div>
		<footer class="t-foot" style="width:100%;box-sizing:border-box">
			<div class="cols"><div><a id="col-one" href="#col-one">Contacto</a><a id="col-two" href="#col-two">Preguntas sobre los pedidos</a></div></div>
			<div class="strip"><a id="strip-one" href="#strip-one">Privacidad</a><a id="strip-two" href="#strip-two" style="width:110px">Condiciones de uso y de venta</a><p id="strip" style="margin:0">Lee (<a class="t-link t-link--inline" href="#strip">las condiciones</a>), por favor.</p></div>
			<p id="footed" style="margin:0">Lee (<a class="t-link t-link--inline" href="#footed">las condiciones</a>), por favor.</p>
		</footer>
	</div>
</div>
