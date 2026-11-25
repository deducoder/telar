<div class="nf-phone">
	<div class="sb">
		<span>9:41</span>
		<span class="sb-r"></span>
	</div>
	<div class="hi"></div>
	<div class="nf-scr">
		<div style="position:relative;flex:1">
			<div class="sb-pg">
				<h3>Colección</h3>
				<p>Elige uno o varios.</p>
				<div class="sb-grid">
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--tint-anil)"></span>
						<h4>Elemento uno</h4>
						<p>$85.00</p>
					</div>
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--tint-teja)"></span>
						<h4>Elemento dos</h4>
						<p>$60.00</p>
					</div>
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--tint-encino)"></span>
						<h4>Elemento tres</h4>
						<p>$120.00</p>
					</div>
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--surface-alt)"></span>
						<h4>Elemento cuatro</h4>
						<p>$45.00</p>
					</div>
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--tint-teja)"></span>
						<h4>Elemento cinco</h4>
						<p>$70.00</p>
					</div>
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--tint-anil)"></span>
						<h4>Elemento seis</h4>
						<p>$95.00</p>
					</div>
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--tint-encino)"></span>
						<h4>Elemento siete</h4>
						<p>$50.00</p>
					</div>
					<div class="t-card t-card--photo">
						<span class="ph" style="background:var(--surface-alt)"></span>
						<h4>Elemento ocho</h4>
						<p>$110.00</p>
					</div>
				</div>
			</div>
			<div class="sb-fl" style="bottom:24px">
				<div class="t-sumbar">
					<span class="t-sumbar-t">
						<b>2 elementos</b>
						<small>$145.00</small>
					</span>
					<button class="t-btn t-btn--primary">Continuar</button>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.nf-phone{ transform:translateZ(0);position:relative;flex:none;width:360px;height:760px;margin:0 auto;border-radius:40px;overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.nf-phone .sb{ position:absolute;left:0;right:0;top:0;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;font:600 15px/20px var(--font-text);color:var(--text);z-index:3;background:var(--surface)}
	.nf-phone .sb-r{ width:64px;height:12px;border-radius:4px;background:currentColor;opacity:.85}
	.nf-phone .hi{ position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:134px;height:5px;border-radius:999px;background:var(--text);z-index:3}
	.nf-scr{ position:absolute;left:0;right:0;top:44px;bottom:0;display:flex;flex-direction:column}
	.nf-scr.end{ top:auto;bottom:0;padding:0 16px 24px}
	.sb-pg{ position:absolute;inset:0;overflow:hidden;padding:8px 16px 0}
	.sb-pg h3{ margin:0;font:400 32px/40px var(--font-title)}
	.sb-pg>p{ margin:4px 0 0;color:var(--text-muted);font:400 15px/22px var(--font-text)}
	.sb-grid{ display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}
	.sb-grid .t-card--photo>h4{ font:400 16px/22px var(--font-title);margin:10px 10px 0}
	.sb-grid .t-card--photo>p{ margin:2px 10px 0;font:400 13px/18px var(--font-text);color:var(--text-muted);font-variant-numeric:tabular-nums}
	.sb-grid .t-card--photo{ padding:4px 4px 12px}
	.sb-fl{ position:absolute;left:16px;right:16px;z-index:2}
	.sb-desk .sb-pg{ padding:40px 48px 0}
	.sb-desk .sb-grid{ grid-template-columns:repeat(4,1fr);gap:24px;margin-top:24px}
	.sb-desk .sb-fl{ left:48px;right:48px;bottom:24px}
</style>
