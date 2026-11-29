<script lang="ts">
	import CodeDisplay from '../../../../components/CodeDisplay/CodeDisplay.svelte';

	let { theme = 'light', earned = '4', paused = '' }: { theme?: string; earned?: string; paused?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<CodeDisplay
		title="Premio de ejemplo"
		progress={paused ? 'En pausa' : `${earned} de 10 · te faltan ${10 - Number(earned)}`}
		paused={!!paused}
		stamps={{ total: 10, earned: Number(earned), label: `${earned} de 10 sellos` }}
		value="7F3K"
		label="Muéstralo al pagar"
		qrLabel="QR"
		copyLabel="Copiar"
	/>
</div>
