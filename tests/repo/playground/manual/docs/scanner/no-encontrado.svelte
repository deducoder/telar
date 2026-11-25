<div class="phone t-scanner">
	<div class="cam"></div>
	<div class="sb">
		<span>9:41</span>
		<span class="sb-r"></span>
	</div>
	<div class="hi"></div>
	<div class="tw">
		<div class="t-notice t-toast t-notice--error">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
			</svg>
			<span>Código no encontrado</span>
		</div>
	</div>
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
	<div class="t-scanner-mid">
		<svg class="t-scanner-vf" viewBox="0 0 100 100" aria-hidden="true">
			<path d="M2 22V12A10 10 0 0 1 12 2h10M78 2h10a10 10 0 0 1 10 10v10M98 78v10a10 10 0 0 1-10 10H78M22 98H12A10 10 0 0 1 2 88V78" />
		</svg>
		<span class="t-scanner-hint">Apunta al código QR</span>
	</div>
	<div class="t-scanner-bot">
		<button class="t-btn t-btn--float"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M160-200q-33 0-56.5-23.5T80-280v-400q0-33 23.5-56.5T160-760h640q33 0 56.5 23.5T880-680v400q0 33-23.5 56.5T800-200H160Zm0-80h640v-400H160v400Zm160-40h320v-80H320v80ZM200-440h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80ZM200-560h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80ZM160-280v-400 400Z"></path></svg>Escribir el código</button>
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
