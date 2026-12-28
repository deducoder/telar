<script lang="ts">
	import Popover from '../../../../../components/Popover/Popover.svelte';
</script>

<div style="display:flex;align-items:center;justify-content:space-between;gap:16px">
	<span>Envío incluido</span>
	<Popover label="Sobre el envío" triggerClass="t-btn t-btn--text">
		{#snippet trigger()}Más información{/snippet}
		<p>El total incluye el envío. Se cobra al confirmar.</p>
	</Popover>
</div>
