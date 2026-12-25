<div class="box">
	<div class="in">
		<div class="t-veil"></div>
		<div class="t-sheet">
			<span class="grab"></span>
			<div class="t-sheet-head">
				<button class="t-iconbtn" aria-label="Cerrar">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
					</svg>
				</button>
				<div><h4>Editar sección</h4></div>
				<button class="t-iconbtn t-iconbtn--primary" aria-label="Guardar">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z" />
					</svg>
				</button>
			</div>
			<div class="body">
				<div class="t-group">
					<label class="t-line"><span>Visible<small>Se muestra en la lista</small></span><input class="t-switch" type="checkbox" role="switch" checked /></label>
				</div>
				<div style="display:flex;flex-direction:column;align-items:center;padding-top:8px"><button type="button" class="t-btn t-btn--text t-btn--danger t-btn--block" aria-label="Eliminar sección">Eliminar</button></div>
			</div>
		</div>
		<div class="t-veil v2"></div>
		<div class="t-dialog" role="alertdialog">
			<h4>¿Eliminar Sección uno?</h4>
			<p>Se elimina para siempre. Los elementos que tenga se quedan sin sección.</p>
			<div class="t-decide">
				<button class="t-btn t-btn--secondary">Cancelar</button>
				<button class="t-btn t-btn--destructive">Eliminar</button>
			</div>
		</div>
	</div>
</div>
<style>
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:360px;height:560px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.box>.in{ position:absolute;inset:0}
	.box .t-veil{ position:absolute;inset:0;z-index:4}
	.box .t-veil.v2{ z-index:6}
	.box .t-sheet{ position:absolute;left:0;right:0;z-index:5;bottom:0;padding-bottom:32px}
	.box .t-sheet>.body{ margin-bottom:0;padding-bottom:0}
	.box .t-dialog{ position:absolute;z-index:7}
	.box .t-sheet{ box-shadow:none}
</style>
