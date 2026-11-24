<script lang="ts" module>
	export const piece = {
		title: 'Scanner',
		board: '06 Page',
		states: [
			'Sin acceso a la cámara'
		],
		checks: {
			'Sin acceso a la cámara': '.t-scanner-denied[role="dialog"]'
		},
		opens: {
			'Sin acceso a la cámara': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Scanner from '../../../../components/Scanner.svelte';
	const frame = 'position:relative;height:420px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
	let on = $state(false);
</script>

<State name="Sin acceso a la cámara"><button type="button" class="t-btn t-btn--secondary" onclick={() => (on = true)}>Abrir escáner</button>{#if on}<div style={frame}><Scanner closeLabel="Cerrar" torchLabel="Linterna" hint="Apunta al código QR" typeLabel="Escribir el código" deniedTitle="Sin acceso a la cámara" deniedText="Permite la cámara en los ajustes o escribe el código." onclose={() => (on = false)} /></div>{/if}</State>
