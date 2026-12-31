<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Steps from '../../../../../components/Steps/Steps.svelte';

	type Status = 'done' | 'running' | 'waiting' | 'failed' | 'attention' | 'paused';
	const names = ['Recibido', 'Revisión', 'Firma', 'Cierre'];
	const reasons: Partial<Record<Status, string>> = { failed: 'No se pudo leer el archivo', attention: 'Falta una firma', paused: 'Sigue mañana a las 9:00' };

	let at = $state(1);
	let stop = $state<Status | null>(null);
	const ended = $derived(at === names.length);
	const steps = $derived(names.map((name, i) => ({
		name,
		detail: i < at ? `Listo a las 1${i}:20` : i === at ? (stop ? reasons[stop] : 'Tarda unos minutos') : undefined,
		status: (i < at ? 'done' : i > at ? 'waiting' : stop ?? 'running') as Status
	})));

	function next() {
		if (ended) at = 0;
		else if (stop) stop = null;
		else at++;
	}
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<h3 style="margin:0;font:400 28px/36px var(--font-title)">{ended ? 'Tu solicitud está lista' : stop ? 'Tu solicitud se detuvo' : 'Tu solicitud va en camino'}</h3>
	<Steps {steps} label="Pasos de la solicitud" />
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		<Button small variant="tonal" onclick={next}>{ended ? 'Empezar de nuevo' : stop ? 'Resolver' : 'Siguiente paso'}</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'failed')}>Error</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'attention')}>Aviso</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'paused')}>Pausa</Button>
	</div>
</div>
