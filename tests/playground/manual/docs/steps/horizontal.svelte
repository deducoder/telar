<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Steps from '../../../../../components/Steps/Steps.svelte';

	type Status = 'done' | 'running' | 'waiting' | 'failed' | 'attention' | 'paused';
	const names = ['Recibido', 'Revisión', 'Firma', 'Cierre'];

	let at = $state(1);
	let stop = $state<Status | null>(null);
	const ended = $derived(at === names.length);
	const steps = $derived(names.map((name, i) => ({
		name,
		status: (i < at ? 'done' : i > at ? 'waiting' : stop ?? 'running') as Status
	})));

	function next() {
		if (ended) at = 0;
		else if (stop) stop = null;
		else at++;
	}
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<h3 style="margin:0;font:400 22px/28px var(--font-title)">Solicitud 14</h3>
	<Steps {steps} layout="horizontal" label="Pasos de la solicitud" />
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		<Button small variant="tonal" onclick={next}>{ended ? 'Empezar de nuevo' : stop ? 'Resolver' : 'Siguiente paso'}</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'failed')}>Error</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'attention')}>Aviso</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'paused')}>Pausa</Button>
	</div>
</div>
