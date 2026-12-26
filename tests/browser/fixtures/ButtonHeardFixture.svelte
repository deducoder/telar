<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';

	const { theme = 'light' }: { theme?: string } = $props();
	let taps = $state(0);
	const tap = () => taps++;
</script>

<!-- A button with its reason, one whose product describes it too, and one that can be used -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:grid;gap:24px">
	<Button block disabled disabledReason="Tiene 3 elementos." onclick={tap}>Eliminar</Button>
	<p id="note">Se guarda como borrador.</p>
	<Button block disabled disabledReason="Falta el precio." aria-describedby="note" onclick={tap}>Publicar</Button>
	<Button block disabledReason="No se dice." onclick={tap}>Guardar</Button>
	<output id="taps">{taps}</output>
</div>
