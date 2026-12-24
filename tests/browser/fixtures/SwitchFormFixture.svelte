<script lang="ts">
	import Switch from '../../../components/Switch/Switch.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let mail = $state(true);
	let visible = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div class="t-group">
			<Switch id="mail" name="avisos" label="Recibir avisos" detail="Por correo, una vez al día." bind:checked={mail} />
			<Switch id="visible" name="visible" label="Perfil visible" bind:checked={visible} />
			<Switch id="charge" name="cobro" label="Cobrar en línea" detail="Primero agrega una cuenta." disabled />
		</div>
		<button type="submit" class="t-btn">Guardar</button>
	</form>
	<output id="value">{mail} {visible}</output>
</div>
