<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const MAIL = 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	<div class="t-legal" id="legal">
		<section><h3>Uso del servicio</h3><p>Texto de la primera sección con contenido de ejemplo.</p></section>
		<section><h3>Privacidad</h3><p>Texto de la segunda sección con contenido de ejemplo.</p></section>
	</div>
	<label class="t-checkline" id="accept" style="margin-top:16px">
		<input type="checkbox" class="t-check" id="box" />
		<span>Acepto los <a class="t-link" id="link" href="#terms">términos</a> y el <a class="t-link" href="#privacy">aviso</a></span>
	</label>
	<div class="t-line" id="lead" style="margin-top:16px">
		<span class="t-icircle" id="circle"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MAIL} /></svg></span>
		<span>Novedad con ícono</span>
	</div>
</div>
