<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<main class="t-read" id="read">
		<header class="t-pagehead" id="head"><h1>Aviso de privacidad</h1></header>
		<div class="t-legal" id="legal">
			<section id="one">
				<h3>Qué datos usamos</h3>
				<p id="para">Usamos solo los datos que nos das para atender tus pedidos.</p>
				<ul id="list">
					<li>Tu nombre, para saber a quién entregar.</li>
					<li>Tu teléfono, para avisarte cuando tu pedido esté listo.</li>
				</ul>
			</section>
			<section id="two"><h3>Tus derechos</h3><p>Puedes pedir que borremos tus datos cuando quieras.</p></section>
		</div>
		<footer class="t-minifoot" id="foot">Hecho con cuidado</footer>
	</main>
</div>
