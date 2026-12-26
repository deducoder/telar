<script lang="ts">
	import { untrack } from 'svelte';
	import Toast from '../../../../../components/Toast/Toast.svelte';

	let toast = $state<{ id: number; tone: 'success'; text: string } | null>(null);
	let running = $state(true);
	let count = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const show = () => {
		toast = { id: ++count, tone: 'success', text: 'Guardado' };
	};
	// It enters, rests its time, leaves by itself, waits a moment and comes back
	const gone = () => {
		toast = null;
		if (running) timer = setTimeout(show, 1200);
	};
	$effect(() => {
		if (running) untrack(() => !toast && show());
		return () => clearTimeout(timer);
	});
</script>

<div style="position:relative;height:120px;transform:translateZ(0);overflow:hidden">
	<Toast {toast} ondismiss={gone} />
</div>
<button type="button" class="t-btn t-btn--text" onclick={() => (running = !running)}>{running ? 'Pausar ciclo' : 'Reanudar ciclo'}</button>
