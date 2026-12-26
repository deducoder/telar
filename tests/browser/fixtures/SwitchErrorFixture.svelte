<script lang="ts">
	import { untrack } from 'svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	let { theme = 'light', error }: { theme?: string; error?: string } = $props();
	let wrong = $state(untrack(() => error));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div class="t-group">
			<Switch label="Recibir avisos" detail="Por correo, una vez al día." error={wrong} />
			<Switch label="Perfil visible" />
		</div>
		<button type="submit" class="t-btn">Guardar</button>
	</form>
	<button type="button" class="t-btn" id="fail" onclick={() => (wrong = 'No se guardó. Prueba otra vez.')}>Fallar</button>
	<button type="button" class="t-btn" id="fix" onclick={() => (wrong = undefined)}>Quitar</button>
</div>
