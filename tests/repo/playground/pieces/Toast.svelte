<script lang="ts" module>
	export const piece = {
		title: 'Toast',
		board: '05 Surfaces',
		states: [
			'Éxito',
			'Información',
			'Error',
			'Con deshacer'
		],
		checks: {
			'Éxito': '.t-toast.t-notice--ok[role="status"]',
			'Información': '.t-toast.t-notice--info[role="status"]',
			'Error': '.t-toast.t-notice--error[role="alert"]',
			'Con deshacer': '.t-toast .t-btn--text'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Toast from '../../../../components/Toast.svelte';
	const frame = 'position:relative;height:200px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="Éxito"><div style={frame}><Toast toast={{ id: 1, tone: "ok", text: "Cambios guardados" }} /></div></State>
<State name="Información"><div style={frame}><Toast toast={{ id: 1, tone: "info", text: "Tu pedido llega mañana" }} /></div></State>
<State name="Error"><div style={frame}><Toast toast={{ id: 1, tone: "error", text: "No se pudo guardar" }} /></div></State>
<State name="Con deshacer"><div style={frame}><Toast toast={{ id: 1, tone: "ok", text: "Archivado", undoLabel: "Deshacer", onundo: () => {} }} /></div></State>
