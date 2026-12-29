<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let added = $state(false);
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<div class="t-group">
		<Switch label="Cobrar en línea" detail={added ? 'Llega a tu cuenta al día siguiente.' : 'Primero agrega una cuenta.'} disabled={!added} />
	</div>
	<div><Button variant="secondary" small disabled={added} onclick={() => (added = true)}>Agregar cuenta</Button></div>
</div>
