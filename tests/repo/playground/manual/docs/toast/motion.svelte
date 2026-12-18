<script lang="ts">
	import Toast from '../../../../../../components/Toast/Toast.svelte';

	type Tone = 'ok' | 'info' | 'error';
	const tones: { tone: Tone; text: string }[] = [
		{ tone: 'ok', text: 'Guardado' },
		{ tone: 'info', text: 'Copiado' },
		{ tone: 'error', text: 'Sin conexión' }
	];
	let toast = $state<{ id: number; tone: Tone; text: string } | null>(null);
	let count = 0;
</script>

<!-- Each button brings its toast: it arrives from its icon, leaves by itself in 4 s and can be swiped up. -->
<div style="position:relative;height:120px;transform:translateZ(0);overflow:hidden">
	<Toast {toast} ondismiss={() => (toast = null)} />
</div>
<div style="display:flex;flex-wrap:wrap;gap:8px">
	{#each tones as one (one.tone)}
		<button type="button" class="t-btn t-btn--secondary" onclick={() => (toast = { id: ++count, ...one })}>{one.text}</button>
	{/each}
</div>
