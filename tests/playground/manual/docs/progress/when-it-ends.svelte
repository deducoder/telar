<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Notice from '../../../../../components/Notice/Notice.svelte';
	import Progress from '../../../../../components/Progress/Progress.svelte';

	let done = $state(false);
</script>

<div style="display:flex;flex-direction:column;gap:16px;width:100%">
	<Progress label="Importando tu lista" value={done ? 100 : 80} valueLabel={done ? 'Listo' : '80 %'} />
	{#if done}<Notice tone="success" title="Tu lista ya está" text="Puedes revisarla cuando quieras." />{/if}
	<div><Button small variant="tonal" onclick={() => (done = !done)}>{done ? 'Empezar de nuevo' : 'Terminar'}</Button></div>
</div>
