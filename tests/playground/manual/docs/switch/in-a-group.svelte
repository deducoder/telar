<script lang="ts">
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let visible = $state(true);
</script>

<div class="t-group">
	<Switch label="Perfil visible" detail={visible ? 'Te encuentran por tu nombre.' : 'Nadie te encuentra.'} bind:checked={visible} />
	<Switch label="Mostrar mi correo" detail="A quienes ya te siguen." />
	<Switch label="Recibir mensajes" checked />
</div>
