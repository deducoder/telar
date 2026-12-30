<script lang="ts" module>
	export const piece = {
		title: 'Notice',
		board: '07 Feedback',
		states: [
			'Info',
			'Success',
			'Warning',
			'Error',
			'With action',
			'With action, hover',
			'With action, pressed',
			'With action in the page',
			'With action in the page, busy'
		],
		checks: {
			'Info': '.t-notice--info[role="status"] > .t-ico + div > b',
			'Success': '.t-notice--success',
			'Warning': '.t-notice--warning',
			'Error': '.t-notice--danger[role="alert"]',
			'With action': 'a.t-notice--action .chev',
			'With action, hover': 'a.t-notice--action.is-hover',
			'With action, pressed': 'a.t-notice--action.is-active',
			'With action in the page': 'button.t-notice--action:not([aria-busy]) .chev',
			'With action in the page, busy': 'button.t-notice--action.is-busy[aria-disabled="true"][aria-busy="true"] > .t-ico--running'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Notice from '../../../components/Notice/Notice.svelte';
	import { STATUS_SYMBOLS, symbolMarkup } from '../../../components/shared/status';
</script>

<State name="Info"><div class="t-notice t-notice--info" role="status"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><div><b>Solicitud en revisión</b>Te avisamos cuando esté lista.</div></div></State>
<State name="Success"><div class="t-notice t-notice--success" role="status"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><div><b>Cambios guardados</b>Los cambios ya están visibles.</div></div></State>
<State name="Warning"><div class="t-notice t-notice--warning" role="status"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M508.5-291.5Q520-303 520-320t-11.5-28.5Q497-360 480-360t-28.5 11.5Q440-337 440-320t11.5 28.5Q463-280 480-280t28.5-11.5ZM440-440h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><div><b>Quedan 3 elementos</b>Agrega más para no quedarte sin ellos.</div></div></State>
<State name="Error"><div class="t-notice t-notice--danger" role="alert"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><div><b>No se pudo guardar</b>Revisa tu conexión e inténtalo otra vez.</div></div></State>
<State name="With action"><a href="#actualizar" class="t-notice t-notice--info t-notice--action"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><span><b>Hay una versión nueva</b>Toca para actualizar.</span><span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></span></a></State>
<State name="With action, hover"><a href="#actualizar" class="t-notice t-notice--info t-notice--action is-hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><span><b>Hay una versión nueva</b>Toca para actualizar.</span><span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></span></a></State>
<State name="With action, pressed"><a href="#actualizar" class="t-notice t-notice--info t-notice--action is-active"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg><span><b>Hay una versión nueva</b>Toca para actualizar.</span><span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></span></a></State>
<State name="With action in the page"><Notice tone="info" title="Activa las notificaciones" text="Toca para recibir avisos." onactivate={() => {}} /></State>
<State name="With action in the page, busy"><button type="button" class="t-notice t-notice--info t-notice--action is-busy" aria-disabled="true" aria-busy="true"><svg class="t-ico t-ico--running" viewBox={STATUS_SYMBOLS.running.viewBox} aria-hidden="true">{@html symbolMarkup('running')}</svg><span><b>Activa las notificaciones</b>Activando…</span><span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></span></button></State>
