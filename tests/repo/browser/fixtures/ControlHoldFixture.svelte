<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;flex-direction:column;align-items:flex-start;gap:16px">
	<!-- What is touched: its text is not selected -->
	<button data-control class="t-btn t-btn--primary" type="button">Guardar</button>
	<button data-control class="t-iconbtn" type="button" aria-label="Más">+</button>
	<div class="t-stepper"><button data-control type="button">Menos</button></div>
	<div class="t-days"><button data-control type="button" aria-pressed="false">Lun</button></div>
	<div class="t-field"><button data-control class="t-fieldbtn" type="button">Elegir fecha</button></div>
	<button data-control class="t-disc" type="button" aria-expanded="false">Detalles</button>
	<div class="t-srow"><button data-control class="t-dl-row" type="button">Una fila</button></div>
	<div class="t-tabbar" style="--tabs:1"><button data-control type="button" role="tab">Inicio</button></div>
	<details><summary data-control>Más opciones</summary><p>Lo que se abre.</p></details>
	<div data-control role="button" tabindex="0">Un botón propio</div>
	<div data-control role="option" aria-selected="false">Una opción</div>
	<div data-control role="menuitem">Compartir</div>
	<label data-control class="t-choice"><input type="checkbox" class="t-check" /> Recordarme</label>
	<label data-control class="t-choice"><input type="radio" class="t-radio" name="r" /> Una opción de radio</label>
	<a data-control class="t-row" href="#a">Una fila con enlace</a>
	<a data-control class="t-wrow" href="#a">Un registro</a>
	<a data-control class="t-card--photo" href="#a">Una tarjeta</a>

	<!-- What is read: its text is selected as always -->
	<h2 data-content>Un título</h2>
	<p data-content>Un párrafo con un <a data-content class="t-link t-link--inline" href="#a">enlace</a> dentro.</p>
	<div class="t-dl"><div class="t-dl-row"><span data-content>Un valor de la lista</span></div></div>
	<pre data-content><code>npm install telar</code></pre>
	<a data-content class="t-link" href="#a">Un enlace de texto</a>

	<!-- What is typed, even inside what is touched -->
	<input data-field class="t-input" value="Un texto escrito" />
	<textarea data-field class="t-input">Un texto largo</textarea>
	<label class="t-choice"><input type="checkbox" class="t-check" /> <input data-field class="t-input" value="Dentro de una etiqueta" /></label>
	<div role="button" tabindex="0"><span data-field contenteditable="true">Editable</span></div>
</div>
