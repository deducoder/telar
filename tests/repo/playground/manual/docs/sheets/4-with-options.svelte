<div style="padding:24px 20px;display:flex;flex-direction:column;gap:12px">
	<span style="font:400 28px/32px var(--font-title)">Título de pantalla</span>
	<div class="t-row">
		<span>Elemento uno<small>Detalle breve</small></span>
	</div>
	<div class="t-row">
		<span>Elemento dos<small>Detalle breve</small></span>
	</div>
	<div class="t-row">
		<span>Elemento tres<small>Detalle breve</small></span>
	</div>
	<div class="t-row">
		<span>Elemento cuatro<small>Detalle breve</small></span>
	</div>
</div>
<div class="t-veil"></div>
<div class="t-sheet">
	<span class="grab"></span>
	<div class="t-sheet-head">
		<button class="t-iconbtn" aria-label="Cerrar">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
			</svg>
		</button>
		<div>
			<h4>Editar elemento</h4>
			<span>Elemento uno</span>
		</div>
		<button class="t-iconbtn is-active" aria-label="Opciones">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" />
			</svg>
		</button>
	</div>
	<div class="t-field">
		<label class="t-label">Nombre</label>
		<input class="t-input" value="Elemento uno" />
	</div>
	<div class="t-field">
		<label class="t-label">Descripción</label>
		<input class="t-input" value="Detalle breve" />
	</div>
	<button class="t-btn t-btn--primary t-btn--block">Guardar</button>
	<div class="t-menu" style="position:absolute;top:68px;right:16px">
		<button><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z"></path></svg>Duplicar</button>
		<button><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z"></path></svg>Compartir</button>
		<hr />
		<button class="danger"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"></path></svg>Eliminar</button>
	</div>
</div>
