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
					<h4>Solicitud 4MA1</h4>
					<span>10:30 · hace 13 min</span>
				</div>
				<span></span>
			</div>
			<div class="body">
				<div class="t-place">
					<div class="t-place-text">
						<span>Calle Uno 210, Centro</span>
						<small>Portón verde, junto a la esquina</small>
						<small>55 1234 5678</small>
					</div>
					<div class="t-decide">
						<a class="t-btn t-btn--text t-btn--small" href="#"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z"></path></svg>Ver ubicación</a>
					</div>
				</div>
				<div class="t-items">
					<div class="t-item">
						<i>1 ×</i>
						<span>Elemento seis<small>Detalle breve</small></span>
					</div>
					<div class="t-item">
						<i>2 ×</i>
						<span>Elemento siete<small>Detalle breve</small></span>
					</div>
				</div>
				<div class="t-total">
					<div>
						<span>Total</span>
						<small>Paga al recibir</small>
					</div>
					<span>$160.00</span>
				</div>
				<div class="t-decide">
					<button class="t-btn t-btn--primary">Lista</button>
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
</style>
