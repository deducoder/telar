<div class="sb-desk">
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
	<div class="sb-fl">
		<div class="t-sumbar t-sumbar--wide">
			<span class="t-sumbar-t">
				<b>2 elementos</b>
				<small>$145.00</small>
			</span>
			<button class="t-btn t-btn--primary">Continuar</button>
		</div>
	</div>
</div>

<style>
	.sb-pg{ position:absolute;inset:0;overflow:hidden;padding:8px 16px 0}
	.sb-pg h3{ margin:0;font:400 32px/40px var(--font-title)}
	.sb-pg>p{ margin:4px 0 0;color:var(--text-muted);font:400 15px/22px var(--font-text)}
	.sb-grid{ display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}
	.sb-grid .t-card--photo>h4{ font:400 16px/22px var(--font-title);margin:10px 10px 0}
	.sb-grid .t-card--photo>p{ margin:2px 10px 0;font:400 13px/18px var(--font-text);color:var(--text-muted);font-variant-numeric:tabular-nums}
	.sb-grid .t-card--photo{ padding:4px 4px 12px}
	.sb-fl{ position:absolute;left:16px;right:16px;z-index:2}
	.sb-desk{ position:relative;width:1024px;max-width:100%;height:520px;margin:0 auto;border-radius:16px;box-shadow:0 0 0 1px var(--line);background:var(--surface);overflow:hidden;color:var(--text)}
	.sb-desk .sb-pg{ padding:40px 48px 0}
	.sb-desk .sb-grid{ grid-template-columns:repeat(4,1fr);gap:24px;margin-top:24px}
	.sb-desk .sb-fl{ left:48px;right:48px;bottom:24px}
</style>
