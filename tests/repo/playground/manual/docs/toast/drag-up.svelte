<div class="phone">
	<div class="sb">
		<span>9:41</span>
		<span class="sb-r"></span>
	</div>
	<div class="scr">
		<h3>Sección uno</h3>
		<div class="t-row">
			<span>Elemento uno</span>
		</div>
		<div class="t-row">
			<span>Elemento dos</span>
		</div>
		<div class="t-row">
			<span>Elemento tres</span>
		</div>
	</div>
	<span class="ghost"></span>
	<div class="t-notice t-toast t-notice--ok is-held" style="transform:translateY(-26px)">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
			<path d="m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
		</svg>
		<span>Pasó a Sección dos</span>
		<button type="button" class="t-btn t-btn--text">Deshacer</button>
	</div>
	<span class="finger" style="left:160px;top:46px"></span>
</div>

<style>
	.phone{ transform:translateZ(0);position:relative;width:360px;height:260px;border-radius:40px 40px 0 0;overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.phone .sb{ position:absolute;left:0;right:0;top:0;height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;font:600 15px/20px var(--font-text);color:var(--text)}
	.phone .sb-r{ width:48px;height:12px;border-radius:4px;background:currentColor;opacity:.85}
	.phone .scr{ position:absolute;left:0;right:0;top:52px;padding:0 16px;display:flex;flex-direction:column;gap:12px}
	.phone .scr h3{ margin:8px 0 0;font:400 32px/40px var(--font-title)}
	.phone .t-toast{ position:absolute;left:16px;right:16px;top:60px;z-index:2}
	.ghost{ position:absolute;left:16px;right:16px;top:60px;height:68px;border-radius:999px;border:1.5px dashed var(--line-strong);z-index:1}
	.finger{ position:absolute;width:40px;height:40px;border-radius:50%;background:color-mix(in srgb,var(--text) 18%,transparent);border:2px solid color-mix(in srgb,var(--text) 40%,transparent);z-index:3}
</style>
