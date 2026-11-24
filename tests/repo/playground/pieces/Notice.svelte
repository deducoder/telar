<script lang="ts" module>
	export const piece = {
		title: 'Notice',
		board: '05 Surfaces',
		states: [
			'Información',
			'Éxito',
			'Advertencia',
			'Error',
			'Con acción',
			'Con acción, con hover',
			'Con acción, presionado'
		],
		checks: {
			'Información': '.t-notice--info[role="status"] > .t-ico + div > b',
			'Éxito': '.t-notice--ok',
			'Advertencia': '.t-notice--warning',
			'Error': '.t-notice--error[role="alert"]',
			'Con acción': 'a.t-notice--action .chev',
			'Con acción, con hover': 'a.t-notice--action.is-hover',
			'Con acción, presionado': 'a.t-notice--action.is-active'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Información"><div class="t-notice t-notice--info" role="status"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><div><b>Pedido en camino</b>Llega entre 2 y 3 días hábiles.</div></div></State>
<State name="Éxito"><div class="t-notice t-notice--ok" role="status"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><div><b>Cambios guardados</b>Tu tienda ya muestra el nuevo precio.</div></div></State>
<State name="Advertencia"><div class="t-notice t-notice--warning" role="status"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm330.5-51.5Q520-263 520-280t-11.5-28.5Q497-320 480-320t-28.5 11.5Q440-297 440-280t11.5 28.5Q463-240 480-240t28.5-11.5ZM440-360h80v-200h-80v200Zm40-100Z" /></svg><div><b>Quedan 3 piezas</b>Agrega más existencias para no perder ventas.</div></div></State>
<State name="Error"><div class="t-notice t-notice--error" role="alert"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><div><b>No se pudo guardar</b>Revisa tu conexión e inténtalo otra vez.</div></div></State>
<State name="Con acción"><a href="#actualizar" class="t-notice t-notice--info t-notice--action"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><span><b>Hay una versión nueva</b>Toca para actualizar.</span><span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></span></a></State>
<State name="Con acción, con hover"><a href="#actualizar" class="t-notice t-notice--info t-notice--action is-hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><span><b>Hay una versión nueva</b>Toca para actualizar.</span><span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></span></a></State>
<State name="Con acción, presionado"><a href="#actualizar" class="t-notice t-notice--info t-notice--action is-active"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><span><b>Hay una versión nueva</b>Toca para actualizar.</span><span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></span></a></State>
