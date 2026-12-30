<script lang="ts">
	import Notice from '../../../../../components/Notice/Notice.svelte';

	// A notice that does something in the page, like asking for a permission, waits while it does it.
	let waiting = $state(false);
	function ask() {
		waiting = true;
		setTimeout(() => (waiting = false), 2000);
	}
</script>

<div style="display:flex;flex-direction:column;gap:8px">
	<div class="t-notice t-notice--info">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
			<path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
		</svg>
		<span><b>Info</b>Algo que conviene saber.</span>
	</div>
	<div class="t-notice t-notice--success">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
			<path d="m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
		</svg>
		<span><b>Listo</b>El cambio quedó guardado.</span>
	</div>
	<div class="t-notice t-notice--warning">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
			<path d="M508.5-291.5Q520-303 520-320t-11.5-28.5Q497-360 480-360t-28.5 11.5Q440-337 440-320t11.5 28.5Q463-280 480-280t28.5-11.5ZM440-440h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
		</svg>
		<span><b>Atención</b>Falta un dato para terminar.</span>
	</div>
	<div class="t-notice t-notice--danger">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
			<path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
		</svg>
		<span><b>Error</b>No se pudo guardar. Intenta de nuevo.</span>
	</div>
	<a class="t-notice t-notice--info t-notice--action" href="#">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
			<path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
		</svg>
		<span><b>Con acción</b>Toca para ver más. Un texto de dos líneas muestra cómo el icono se queda con el título.</span>
		<span class="chev">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
			</svg>
		</span>
	</a>
	<Notice tone="info" title="Activa las notificaciones" text="Te avisamos cuando tu pedido esté listo." onactivate={ask} busy={waiting} busyLabel="Activando…" />
</div>
