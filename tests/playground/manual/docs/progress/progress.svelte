<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Progress from '../../../../../components/Progress/Progress.svelte';

	let value = $state(40);
	let failed = $state(false);
	const done = $derived(value === 100);

	function next() {
		if (failed) failed = false;
		else value = done ? 0 : value + 20;
	}
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Progress label={done ? '3 fotos' : 'Subiendo 3 fotos'} {value} valueLabel={done ? 'Listo' : `${value} %`} error={failed ? 'Se detuvo' : undefined} />
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		<Button small variant="tonal" onclick={next}>{failed ? 'Reintentar' : done ? 'Empezar de nuevo' : 'Avanzar'}</Button>
		<Button small variant="secondary" disabled={done || failed} onclick={() => (failed = true)}>Error</Button>
	</div>
</div>
