<script lang="ts" module>
	export const piece = {
		title: 'Toast',
		board: '07c Toast',
		states: [
			'Success',
			'Info',
			'Error',
			'With undo',
			'Gestures'
		],
		checks: {
			'Success': '.t-toast.t-notice--ok[role="status"]',
			'Info': '.t-toast.t-notice--info[role="status"]',
			'Error': '.t-toast.t-notice--error[role="alert"]',
			'With undo': '.t-toast .t-btn--text',
			'Gestures': '.t-toast ~ .t-btn--text'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Toast from '../../../../components/Toast/Toast.svelte';
	// On the phone: hold it to stop its time, drag it up to take it away, let it go early to see it come back. It is shown again from the button.
	let live = $state<{ id: number; tone: 'ok'; text: string; undoLabel: string; onundo: () => void } | null>(null);
	let shown = 0;
	function show() {
		shown++;
		live = { id: shown, tone: 'ok', text: 'Archivado', undoLabel: 'Deshacer', onundo: () => {} };
	}
	show();
	const frame = 'position:relative;height:200px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="Success"><div style={frame}><Toast toast={{ id: 1, tone: "ok", text: "Cambios guardados" }} /></div></State>
<State name="Info"><div style={frame}><Toast toast={{ id: 1, tone: "info", text: "La solicitud sigue en revisión" }} /></div></State>
<State name="Error"><div style={frame}><Toast toast={{ id: 1, tone: "error", text: "No se pudo guardar" }} /></div></State>
<State name="With undo"><div style={frame}><Toast toast={{ id: 1, tone: "ok", text: "Archivado", undoLabel: "Deshacer", onundo: () => {} }} /></div></State>
<State name="Gestures">
	<div style={frame}>
		<Toast toast={live} ondismiss={() => (live = null)} />
		<button type="button" class="t-btn t-btn--text" style="position:absolute;left:8px;bottom:8px" onclick={show}>Mostrar de nuevo</button>
	</div>
</State>
