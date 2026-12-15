<script lang="ts">
	import CodeDisplay from '../../../../components/CodeDisplay/CodeDisplay.svelte';
	import StampCard from '../../../../components/StampCard/StampCard.svelte';

	let { theme = 'light', earned = '4', paused = '' }: { theme?: string; earned?: string; paused?: string } = $props();
	const card = $derived({
		title: 'Premio de ejemplo',
		progress: paused ? 'En pausa' : `${earned} de 10 · te faltan ${10 - Number(earned)}`,
		paused: !!paused,
		stamps: { total: 10, earned: Number(earned), label: `${earned} de 10 sellos` }
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div id="plain"><StampCard {...card} /></div>
	<div id="coded"><CodeDisplay {...card} value="7F3K" label="Muéstralo al pagar" qrLabel="QR" copyLabel="Copiar" /></div>
</div>
