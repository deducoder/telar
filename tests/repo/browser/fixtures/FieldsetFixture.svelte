<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- A form with two sections and, after them, two groups of options: the first with its help -->
<form class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:40px">
	<section class="t-section" id="s1"><h4>Datos</h4><input class="t-input" aria-label="Nombre" /></section>
	<section class="t-section" id="s2"><h4>Contacto</h4><input class="t-input" aria-label="Teléfono" /></section>
	<fieldset class="t-fieldset" id="f1">
		<legend>Entrega</legend>
		<p class="t-help">Elige una opción.</p>
		<label class="t-choice"><input type="radio" class="t-radio" name="entrega" checked /><span>A domicilio</span></label>
		<label class="t-choice"><input type="radio" class="t-radio" name="entrega" /><span>Para recoger</span></label>
	</fieldset>
	<fieldset class="t-fieldset" id="f2">
		<legend>Pago</legend>
		<label class="t-choice"><input type="radio" class="t-radio" name="pago" checked /><span>Efectivo</span></label>
		<label class="t-choice"><input type="radio" class="t-radio" name="pago" /><span>Tarjeta</span></label>
	</fieldset>
</form>
