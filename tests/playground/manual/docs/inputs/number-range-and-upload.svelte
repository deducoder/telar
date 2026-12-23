<div style="display:flex;flex-direction:column;gap:20px">
	<div class="t-field">
		<label class="t-label">Cantidad</label>
		<div style="display:flex;align-items:center">
			<div class="t-stepper">
				<button aria-label="Menos">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="M200-440v-80h560v80H200Z" />
					</svg>
				</button>
				<output>2</output>
				<button aria-label="Más">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
					</svg>
				</button>
			</div>
		</div>
	</div>
	<div class="t-field">
		<label class="t-label">Horario</label>
		<div class="t-range">
			<div class="t-affix">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z" />
				</svg>
				<input class="t-input" value="09:00" />
			</div>
			<span>a</span>
			<div class="t-affix">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z" />
				</svg>
				<input class="t-input" value="18:00" />
			</div>
		</div>
	</div>
	<div class="t-field">
		<label class="t-label">Imagen</label>
		<div style="display:flex;align-items:center;gap:12px">
			<button class="t-upload">
				<span class="in"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z"></path></svg>Subir imagen</span>
			</button>
			<button class="t-upload is-hover" aria-label="Editar imagen" aria-haspopup="menu">
				<span class="img t-img"></span>
				<span class="t-upload-ov" aria-hidden="true"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z"></path></svg>Editar</span>
			</button>
			<button class="t-upload is-busy">
				<span class="img t-img"></span>
				<span class="bar">
					<i></i>
				</span>
			</button>
			<button class="t-upload is-error">
				<span class="in"><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z"></path></svg>Reintentar</span>
			</button>
		</div>
		<span class="t-help">Empty · filled con hover o foco (dice Editar) · uploading · error</span>
	</div>
</div>
