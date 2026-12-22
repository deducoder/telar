<script lang="ts" module>
	export const piece = {
		title: 'Locked row',
		board: '04d Locked row',
		states: ['Locked screen', 'In settings'],
		checks: {
			'Locked screen': '.t-row--locked + .t-empty',
			'In settings': '.t-section .t-group + a.t-row--locked'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Locked screen">
	<div class="t-section">
		<a class="t-row t-row--locked" href="#plan"><div class="t-lock"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z" /></svg></div><span>Solicitudes con Plus<small>Recíbelas y atiéndelas en orden.</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
		<div class="t-empty"><h4>Aún no recibes solicitudes</h4><p>Con Plus, aparecen aquí en cuanto llegan.</p></div>
	</div>
</State>
<State name="In settings">
	<div class="t-section">
		<h4>Plan</h4>
		<div class="t-group">
			<div class="t-line"><span>Plan</span><span class="t-badge">Gratis</span></div>
			<div class="t-line"><span>Elementos</span><span class="cap">32 de 50</span></div>
		</div>
		<a class="t-row t-row--locked" href="#plan"><div class="t-lock"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z" /></svg></div><span>Más elementos con Plus<small>Hasta 500, y solicitudes en línea.</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
	</div>
	<div class="t-section">
		<h4>Datos</h4>
		<div class="t-group">
			<div class="t-line"><span>Nombre</span><span class="cap">Elemento uno</span></div>
			<div class="t-line"><span>Ubicación</span></div>
		</div>
	</div>
</State>
