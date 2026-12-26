<script lang="ts" module>
	export const piece = {
		title: 'Toast',
		board: '07c Toast',
		states: [
			'Success',
			'Info',
			'Warning',
			'Error',
			'Gestures'
		],
		checks: {
			'Success': '.t-toast.t-notice--success[role="status"]',
			'Info': '.t-toast.t-notice--info[role="status"]',
			'Warning': '.t-toast.t-notice--warning[role="status"]',
			'Error': '.t-toast.t-notice--danger[role="alert"]',
			'Gestures': '.t-toast ~ .t-btn--text'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Toast from '../../../components/Toast/Toast.svelte';
	// On the phone: hold it to stop its time, drag it up to take it away, let it go early to see it come back. It is shown again from the button.
	let live = $state<{ id: number; tone: 'success'; text: string } | null>(null);
	let shown = 0;
	function show() {
		shown++;
		live = { id: shown, tone: 'success', text: 'Archivado' };
	}
	show();
	const frame = 'position:relative;height:200px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="Success"><div style={frame}><Toast toast={{ id: 1, tone: "success", text: "Cambios guardados" }} /></div></State>
<State name="Info"><div style={frame}><Toast toast={{ id: 1, tone: "info", text: "La solicitud sigue en revisión" }} /></div></State>
<State name="Warning"><div style={frame}><Toast toast={{ id: 1, tone: "warning", text: "Guardado sin foto" }} /></div></State>
<State name="Error"><div style={frame}><Toast toast={{ id: 1, tone: "danger", text: "No se pudo guardar" }} /></div></State>
<State name="Gestures">
	<div style={frame}>
		<Toast toast={live} ondismiss={() => (live = null)} />
		<button type="button" class="t-btn t-btn--text" style="position:absolute;left:8px;bottom:8px" onclick={show}>Mostrar de nuevo</button>
	</div>
</State>
