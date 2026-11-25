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
				<div>
					<h4>Solicitud 7F3K</h4>
					<span>10:41 · hace 2 min</span>
				</div>
				<span></span>
			</div>
			<div class="body scrolled">
				<span class="t-badge t-badge--warning"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z"></path></svg>Quedan 12 min</span>
				<div class="det-place">
					<span>Calle Uno 210, Centro</span>
					<small>Referencia breve del lugar</small>
					<span class="acts">
						<a class="t-btn t-btn--text">55 1234 5678</a>
						<a class="t-btn t-btn--text">Ver ubicación</a>
					</span>
				</div>
				<div class="t-items">
					<div class="t-item">
						<i>2 ×</i>
						<span>Elemento uno<small>Sin cebolla</small></span>
					</div>
					<div class="t-item">
						<i>1 ×</i>
						<span>Elemento dos<small>Detalle breve</small></span>
					</div>
					<div class="t-item">
						<i>1 ×</i>
						<span>Elemento tres<small>Detalle breve</small></span>
					</div>
					<div class="t-item">
						<i>3 ×</i>
						<span>Elemento cuatro<small>Detalle breve</small></span>
					</div>
					<div class="t-item">
						<i>1 ×</i>
						<span>Elemento cinco<small>Con una nota más larga que ocupa dos líneas en el teléfono</small></span>
					</div>
					<div class="t-item">
						<i>2 ×</i>
						<span>Elemento seis<small>Detalle breve</small></span>
					</div>
					<div class="t-item">
						<i>1 ×</i>
						<span>Elemento siete<small>Detalle breve</small></span>
					</div>
					<div class="t-item">
						<i>1 ×</i>
						<span>Elemento ocho<small>Detalle breve</small></span>
					</div>
				</div>
				<div class="t-total">
					<div>
						<span>Total</span>
						<small>Espera que aceptes</small>
					</div>
					<span>$145.00</span>
				</div>
				<div class="det-acts">
					<button class="t-btn t-btn--secondary">Rechazar</button>
					<button class="t-btn t-btn--primary">Aceptar</button>
				</div>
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
	.box .t-actsheet{ position:absolute;z-index:5;left:0;right:0;bottom:0;padding-bottom:32px}
	.box :is(.t-sheet,.t-actsheet){ box-shadow:none}
	.box .toastpos{ position:absolute;z-index:8;left:16px;right:16px;top:16px}
	.det-place{ display:flex;flex-direction:column;font:400 15px/22px var(--font-text)}
	.det-place small{ font:400 13px/18px var(--font-text);color:var(--text-muted)}
	.det-place .acts{ display:flex;gap:8px;margin-left:-12px}
	.det-place .acts .t-btn{ min-height:44px;padding:0 12px}
	.det-acts{ display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:8px}
	.det-acts:has(>:only-child){ grid-template-columns:1fr}
	.det-acts>.t-btn{ width:100%;margin:0}
	.scrolled{ justify-content:flex-end}
	.scrolled>*{ flex:none}
</style>
