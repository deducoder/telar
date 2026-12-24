<div class="box">
	<div class="in">
		<div class="t-veil"></div>
		<div class="t-sheet t-sheet--detail">
			<span class="grab"></span>
			<div class="t-sheet-head">
				<button class="t-iconbtn" aria-label="Cerrar">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
					</svg>
				</button>
				<div>
					<h4>Solicitud 7F3K</h4>
					<span class="t-sheet-sub"><span class="t-badge t-badge--warning t-badge--plain"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z"></path></svg>Quedan 12 min</span><span class="t-sheet-sub-sep"></span><span>10:41 · hace 2 min</span></span>
				</div>
				<span></span>
			</div>
			<div class="body scrolled">
				<div class="t-place">
					<div class="t-place-text">
						<span>Calle Uno 210, Centro</span>
						<small>Referencia breve del lugar</small>
						<small>55 1234 5678</small>
					</div>
					<div class="t-decide">
						<a class="t-btn t-btn--text t-btn--small" href="tel:5512345678"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12Z"></path></svg>Llamar</a>
						<a class="t-btn t-btn--text t-btn--small" href="#"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z"></path></svg>Ver ubicación</a>
					</div>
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
				<div class="t-decide">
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
	.scrolled{ justify-content:flex-end}
	.scrolled>*{ flex:none}
</style>
