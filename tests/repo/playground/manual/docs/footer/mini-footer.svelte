<div class="nf-phone">
	<div class="sb">
		<span>9:41</span>
		<span class="sb-r"></span>
	</div>
	<div class="hi"></div>
	<div class="nf-scr">
		<div class="acc">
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
</div>

<style>
	.nf-phone{ transform:translateZ(0);position:relative;flex:none;width:360px;height:760px;margin:0 auto;border-radius:40px;overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.nf-phone .sb{ position:absolute;left:0;right:0;top:0;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;font:600 15px/20px var(--font-text);color:var(--text);z-index:3;background:var(--surface)}
	.nf-phone .sb-r{ width:64px;height:12px;border-radius:4px;background:currentColor;opacity:.85}
	.nf-phone .hi{ position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:134px;height:5px;border-radius:999px;background:var(--text);z-index:3}
	.nf-scr{ position:absolute;left:0;right:0;top:44px;bottom:0;display:flex;flex-direction:column}
	.nf-scr.end{ top:auto;bottom:0;padding:0 16px 24px}
	.acc{ display:flex;flex-direction:column;height:100%;padding:0 16px}
	.acc-top{ display:flex;align-items:center;height:56px;margin:0 -8px}
	.acc-brand{ margin:0 auto;transform:translateX(-22px);font:500 16px/24px var(--font-title)}
	.acc-mid{ flex:1;display:flex;flex-direction:column;gap:20px;padding-top:24px}
	.acc-mid h3{ margin:0 0 4px;font:400 32px/40px var(--font-title)}
	.acc-go{ width:100%;margin-top:8px}
	.acc-bot{ padding-bottom:20px}
	.acc--d .acc-mid{ width:400px;margin:0 auto;padding-top:48px}
	.acc--d .acc-top{ margin:0}
	.nf-scr.end .pg{ padding:0 0 40px}
</style>
