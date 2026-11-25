<div class="box box--surface">
	<div style="position:absolute;left:16px;top:16px">
		<button class="t-iconbtn" aria-label="Cerrar">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
			</svg>
		</button>
	</div>
	<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">
		<div class="t-empty">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160Zm-80 480v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Zm160 480v-80h80v80h-80ZM520-360v-80h80v80h-80Zm80 80v-80h80v80h-80Zm-80 80v-80h80v80h-80Zm80 80v-80h80v80h-80Zm80-80v-80h80v80h-80Zm0-160v-80h80v80h-80Zm80 80v-80h80v80h-80Z" />
			</svg>
			<h4>Sin acceso a la cámara</h4>
			<p>Permite la cámara en los ajustes del navegador, o escribe el código.</p>
			<button class="t-btn t-btn--primary">Escribir el código</button>
		</div>
	</div>
</div>
<style>
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:360px;height:520px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.box--surface{ background:var(--surface)}
	.box .cam{ position:absolute;inset:0;background:radial-gradient(60% 40% at 30% 35%,#5b4a3a 0%,transparent 70%),radial-gradient(50% 35% at 75% 70%,#2f3a40 0%,transparent 70%),radial-gradient(40% 30% at 60% 20%,#6a6157 0%,transparent 70%),#1d1a17}
	.box .t-scanner-top{ top:16px}
	.box .tw{ position:absolute;left:16px;right:16px;top:72px;z-index:5}
	.box .t-sheet{ z-index:5}
</style>
