<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let name = $state<string | null>(null);
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Field label="Nombre del álbum" autocomplete="off" bind:value={name} />
	<Button block disabled={!name?.trim()} disabledReason="Escribe un nombre para poder crearlo.">Crear álbum</Button>
</div>
