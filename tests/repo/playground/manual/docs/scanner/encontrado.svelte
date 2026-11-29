<div class="box t-scanner is-dim">
	<div class="cam"></div>
	<div class="t-scanner-top">
		<button class="t-iconbtn t-iconbtn--float" aria-label="Cerrar">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
			</svg>
		</button>
		<button class="t-iconbtn t-iconbtn--float" aria-label="Linterna">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M400-80v-320H280l280-480v320h120L400-80Z" />
			</svg>
		</button>
	</div>
	<div class="t-sheet" style="padding-bottom:40px">
		<span class="grab"></span>
		<div class="t-sheet-head">
			<button class="t-iconbtn" aria-label="Cerrar">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
				</svg>
			</button>
			<div>
				<h4>Solicitud 7F3K</h4>
				<span>Lista</span>
			</div>
			<span></span>
		</div>
		<div class="t-card t-card--act" style="padding:16px;gap:12px">
			<div class="t-items">
				<div class="t-item">
					<i>2 ×</i>
					<span>Elemento uno</span>
				</div>
				<div class="t-item">
					<i>1 ×</i>
					<span>Elemento dos</span>
				</div>
			</div>
			<div class="t-total">
				<div>
					<span>Total</span>
				</div>
				<span>$78</span>
			</div>
		</div>
		<button class="t-btn t-btn--primary t-btn--block">Completar</button>
	</div>
</div>
<style>
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:360px;height:520px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.box .cam{ position:absolute;inset:0;background:radial-gradient(60% 40% at 30% 35%,#5b4a3a 0%,transparent 70%),radial-gradient(50% 35% at 75% 70%,#2f3a40 0%,transparent 70%),radial-gradient(40% 30% at 60% 20%,#6a6157 0%,transparent 70%),#1d1a17}
	.box .t-scanner-top{ top:16px}
	.box .tw{ position:absolute;left:16px;right:16px;top:72px;z-index:5}
	.box .t-sheet{ z-index:5}
</style>
