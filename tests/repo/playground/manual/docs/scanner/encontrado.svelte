<div class="phone t-scanner is-dim">
	<div class="cam"></div>
	<div class="sb">
		<span>9:41</span>
		<span class="sb-r"></span>
	</div>
	<div class="hi"></div>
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
	.phone{ transform:translateZ(0);position:relative;width:360px;height:760px;margin:0 auto;border-radius:40px;overflow:hidden;box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.phone .sb{ position:absolute;left:0;right:0;top:0;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;font:600 15px/20px var(--font-text);color:#f9f4ee;z-index:6}
	.phone--surface .sb{ color:var(--text)}
	.phone .sb-r{ width:64px;height:12px;border-radius:4px;background:currentColor;opacity:.85}
	.phone .hi{ position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:134px;height:5px;border-radius:999px;background:#f9f4ee;opacity:.9;z-index:6}
	.phone--surface .hi,.phone:has(.t-sheet) .hi{ background:var(--text)}
	.phone .cam{ position:absolute;inset:0;background:radial-gradient(60% 40% at 30% 35%,#5b4a3a 0%,transparent 70%),radial-gradient(50% 35% at 75% 70%,#2f3a40 0%,transparent 70%),radial-gradient(40% 30% at 60% 20%,#6a6157 0%,transparent 70%),#1d1a17}
	.phone .t-scanner-top{ top:52px}
	.phone .tw{ position:absolute;left:16px;right:16px;top:108px;z-index:5}
	.phone .t-sheet{ z-index:5}
</style>
