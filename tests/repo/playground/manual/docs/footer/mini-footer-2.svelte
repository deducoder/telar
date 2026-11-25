<div class="nf-desk">
	<div class="acc acc--d">
		<div class="acc-top">
			<button class="t-iconbtn t-iconbtn--plain" aria-label="Volver">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" />
				</svg>
			</button>
			<span class="acc-brand">Producto</span>
		</div>
		<div class="acc-mid">
			<h3>Entrar</h3>
			<div class="t-field">
				<label class="t-label">Correo</label>
				<input class="t-input" value="nombre@correo.com" />
			</div>
			<div class="t-field">
				<label class="t-label">Contraseña</label>
				<input class="t-input" type="password" value="secreto123" />
			</div>
			<button class="t-btn t-btn--primary acc-go">Entrar</button>
		</div>
		<div class="acc-bot">
			<footer class="t-minifoot">
				<span>Hecho con Producto</span>
				<span class="fl">
					<a href="#">Privacidad</a>
					<a href="#">Términos</a>
				</span>
			</footer>
		</div>
	</div>
</div>

<style>
	.nf-desk{ transform:translateZ(0);width:1024px;max-width:100%;margin:0 auto;border-radius:16px;box-shadow:0 0 0 1px var(--line);background:var(--surface);overflow:hidden;color:var(--text)}
	.nf-desk .t-foot{ margin:0 48px 24px}
	.acc{ display:flex;flex-direction:column;height:100%;padding:0 16px}
	.acc-top{ display:flex;align-items:center;height:56px;margin:0 -8px}
	.acc-brand{ margin:0 auto;transform:translateX(-22px);font:500 16px/24px var(--font-title)}
	.acc-mid{ flex:1;display:flex;flex-direction:column;gap:20px;padding-top:24px}
	.acc-mid h3{ margin:0 0 4px;font:400 32px/40px var(--font-title)}
	.acc-go{ width:100%;margin-top:8px}
	.acc-bot{ padding-bottom:20px}
	.acc--d{ height:640px;padding:0 48px}
	.acc--d .acc-mid{ width:400px;margin:0 auto;padding-top:48px}
	.acc--d .acc-top{ margin:0}
	.nf-desk .pg{ padding:40px 48px 64px}
	.nf-desk .pg-grid{ grid-template-columns:repeat(4,1fr);gap:24px}
</style>
