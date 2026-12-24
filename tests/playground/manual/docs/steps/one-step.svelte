<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Steps from '../../../../../components/Steps/Steps.svelte';

	let done = $state(false);
	const steps = $derived([
		{
			name: 'Copia de seguridad',
			detail: done ? 'Lista a las 10:20' : 'Tarda unos minutos',
			status: done ? ('done' as const) : ('running' as const)
		}
	]);
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Steps {steps} />
	<div>
		<Button small variant="tonal" onclick={() => (done = !done)}>{done ? 'Empezar de nuevo' : 'Terminar'}</Button>
	</div>
</div>
