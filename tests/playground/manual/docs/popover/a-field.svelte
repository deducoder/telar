<script lang="ts">
	import Popover from '../../../../../components/Popover/Popover.svelte';

	let open = $state(false);
	let name = $state('Lista de enero');
	let written = $state('Lista de enero');

	function save() {
		name = written.trim() || name;
		open = false;
	}
</script>

<div style="display:flex;align-items:center;justify-content:space-between;gap:16px">
	<span>{name}</span>
	<Popover label="Cambiar nombre" triggerClass="t-btn t-btn--secondary" bind:open>
		{#snippet trigger()}Cambiar nombre{/snippet}
		{#snippet header()}<h3>Cambiar nombre</h3>{/snippet}
		<input class="t-input" aria-label="Nombre de la lista" bind:value={written} />
		{#snippet footer()}
			<div class="t-decide"><button type="button" class="t-btn t-btn--primary" onclick={save}>Guardar</button></div>
		{/snippet}
	</Popover>
</div>
