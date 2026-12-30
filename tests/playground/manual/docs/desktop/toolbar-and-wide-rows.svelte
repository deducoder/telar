<div style="display:flex;flex-direction:column;gap:16px;padding:16px;min-width:560px;box-sizing:border-box">
	<div class="t-toolbar">
		<label class="t-affix">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" />
			</svg>
			<input class="t-input" placeholder="Buscar" tabindex="-1" />
		</label>
		<span class="t-toolbar-end"></span>
		<div class="t-seg t-seg--icons" role="group" aria-label="Vista">
			<button aria-pressed="true" aria-label="Lista">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z" />
				</svg>
			</button>
			<button aria-pressed="false" aria-label="Cuadrícula">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160Zm-80 480v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Zm-80 480v-320h320v320H520Zm80-80h160v-160H600v160Z" />
				</svg>
			</button>
		</div>
	</div>
	<div class="t-toolbar">
		<div class="t-toolbar-pills">
			<button class="t-pill" aria-pressed="true">Todas</button>
			<button class="t-pill" aria-pressed="false">Sección uno</button>
			<button class="t-pill" aria-pressed="false">Sección dos</button>
			<button class="t-pill" aria-pressed="false">Sección tres</button>
		</div>
	</div>
	<div class="t-wrows" style="--t-cols:minmax(0,2fr) minmax(0,1fr) 96px 136px 24px">
		<div class="t-wrows-head">
			<span>Nombre</span>
			<span>Sección</span>
			<span class="t-num">Precio</span>
			<span>Estado</span>
			<span></span>
		</div>
		<a class="t-wrow" href="#">
			<span class="t-wrow-main">Elemento uno<small>E-001</small></span>
			<span>Sección uno</span>
			<span class="t-num">$18</span>
			<span>
				<span class="t-badge t-badge--success">Disponible</span>
			</span>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
			</svg>
		</a>
		<a class="t-wrow" href="#" aria-current="true">
			<span class="t-wrow-main">Elemento dos<small>E-002</small></span>
			<span>Sección uno</span>
			<span class="t-num">$35</span>
			<span>
				<span class="t-badge t-badge--success">Disponible</span>
			</span>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
			</svg>
		</a>
		<a class="t-wrow" href="#">
			<span class="t-wrow-main">Elemento tres<small>E-003</small></span>
			<span>Sección dos</span>
			<span class="t-num">$45</span>
			<span>
				<span class="t-badge t-badge--muted">Pausado</span>
			</span>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
			</svg>
		</a>
		<a class="t-wrow" href="#">
			<span class="t-wrow-main">Elemento cuatro<small>E-004</small></span>
			<span>Sección dos</span>
			<span class="t-num">$25</span>
			<span>
				<span class="t-badge t-badge--success">Disponible</span>
			</span>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
			</svg>
		</a>
	</div>
</div>
