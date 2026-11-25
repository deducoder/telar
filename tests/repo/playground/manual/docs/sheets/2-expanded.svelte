<div style="padding:24px 20px;display:flex;flex-direction:column;gap:12px">
	<span style="font:400 28px/32px var(--font-title)">Título de pantalla</span>
	<div class="t-row">
		<span>Elemento uno<small>Detalle breve</small></span>
	</div>
	<div class="t-row">
		<span>Elemento dos<small>Detalle breve</small></span>
	</div>
	<div class="t-row">
		<span>Elemento tres<small>Detalle breve</small></span>
	</div>
	<div class="t-row">
		<span>Elemento cuatro<small>Detalle breve</small></span>
	</div>
</div>
<div class="t-veil"></div>
<div class="t-sheet t-sheet--full">
	<span class="grab"></span>
	<div class="t-sheet-head">
		<button class="t-iconbtn" aria-label="Cerrar">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
			</svg>
		</button>
		<div>
			<h4>Título de hoja</h4>
			<span>Subtítulo</span>
		</div>
		<span></span>
	</div>
	<div class="body">
		<div class="t-field">
			<label class="t-label">Nombre</label>
			<input class="t-input" value="Elemento uno" />
		</div>
		<div class="t-field">
			<label class="t-label">Descripción</label>
			<textarea class="t-input">Un texto de varias líneas.</textarea>
		</div>
		<div class="t-group" style="padding:4px 16px">
			<div class="t-dl">
				<a class="t-dl-row" href="#">Opciones<span class="v">3</span><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
				<a class="t-dl-row" href="#">Detalles<svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
			</div>
		</div>
		<div class="t-field">
			<label class="t-label">Código</label>
			<input class="t-input" value="A-01" />
		</div>
	</div>
	<button class="t-btn t-btn--primary t-btn--block">Guardar</button>
</div>
