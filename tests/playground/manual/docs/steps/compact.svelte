<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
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
	<Steps {steps} layout="compact" label="Pasos de la solicitud" />
	<List title="Lo demás">
		<ListItem label="Citas" value="2" href="#citas" />
		<ListItem label="Documentos" value="5" href="#documentos" />
	</List>
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		<Button small variant="tonal" onclick={next}>{ended ? 'Empezar de nuevo' : stop ? 'Resolver' : 'Siguiente paso'}</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'failed')}>Error</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'attention')}>Aviso</Button>
		<Button small variant="secondary" disabled={ended} onclick={() => (stop = 'paused')}>Pausa</Button>
	</div>
</div>
