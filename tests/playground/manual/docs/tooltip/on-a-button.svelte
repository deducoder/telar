<script lang="ts">
	import Tooltip from '../../../../../components/Tooltip/Tooltip.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
</script>

<div style="display:flex;flex-wrap:wrap;gap:8px">
	<Button>Guardar</Button>
	<Tooltip text="Crea otra igual y la abre">
		<Button variant="secondary">Duplicar</Button>
	</Tooltip>
</div>
