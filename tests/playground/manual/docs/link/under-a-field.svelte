<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import Link from '../../../../../components/Link/Link.svelte';
</script>

<form style="display:flex;flex-direction:column;align-items:flex-start;gap:8px" onsubmit={(event) => event.preventDefault()}>
	<div style="align-self:stretch"><Field label="Contraseña" type="password" name="contrasena" autocomplete="current-password" /></div>
	<Link href="#recuperar">¿Olvidaste tu contraseña?</Link>
	<Button block type="submit">Entrar</Button>
</form>
