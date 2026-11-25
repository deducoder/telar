<div style="display:flex;flex-direction:column;gap:24px">
	<div style="display:flex;flex-direction:column;gap:8px">
		<div style="display:flex;flex-direction:column;gap:16px;padding:20px;border:1px solid var(--line);border-radius:var(--radius-block)">
			<div style="display:flex;flex-direction:column;align-items:center;text-align:center">
				<span style="font:400 22px/28px var(--font-title)">En revisión</span>
				<span style="font:400 14px/20px var(--font-text);color:var(--text-muted)">Te avisamos cuando cambie.</span>
			</div>
			<ol class="t-steps">
				<li class="done">
					<span>Enviada</span>
				</li>
				<li class="now" aria-current="step">
					<span>En revisión</span>
				</li>
				<li>
					<span>Aprobada</span>
				</li>
				<li>
					<span>Completa</span>
				</li>
			</ol>
		</div>
		<span class="t-help">Segmented · en la pantalla del proceso, bajo el título que dice el estado.</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px">
		<div style="display:flex;flex-direction:column;gap:16px;padding:20px;border:1px solid var(--line);border-radius:var(--radius-block)">
			<div style="display:flex;flex-direction:column;align-items:center;text-align:center">
				<span style="font:400 22px/28px var(--font-title)">Cancelada</span>
				<span style="font:400 14px/20px var(--font-text);color:var(--text-muted)">No se cobró nada.</span>
			</div>
			<ol class="t-steps">
				<li class="done">
					<span>Enviada</span>
				</li>
				<li class="stop" aria-current="step">
					<span>Cancelada</span>
				</li>
				<li>
					<span>Aprobada</span>
				</li>
				<li>
					<span>Completa</span>
				</li>
			</ol>
		</div>
		<span class="t-help">Detenida · el tramo donde paró, en peligro y con su nombre; lo que sigue queda vacío.</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px">
		<a class="t-notice t-notice--info t-notice--action" href="#">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
			</svg>
			<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px">
				<span><b>Solicitud 7F3K</b>En revisión · paso 2 de 4</span>
				<ol class="t-steps t-steps--compact">
					<li class="done">
						<span>Enviada</span>
					</li>
					<li class="now" aria-current="step">
						<span>En revisión</span>
					</li>
					<li>
						<span>Aprobada</span>
					</li>
					<li>
						<span>Completa</span>
					</li>
				</ol>
			</span>
			<span class="chev">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
				</svg>
			</span>
		</a>
		<span class="t-help">Compact · dentro de un aviso, en una pantalla que no es del proceso. Toca para ir al seguimiento.</span>
	</div>
</div>
