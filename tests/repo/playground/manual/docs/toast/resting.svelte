<script lang="ts">
	import { untrack } from 'svelte';
	import Toast from '../../../../../../components/Toast/Toast.svelte';

	let toast = $state<{ id: number; tone: 'ok'; text: string; undoLabel: string; onundo: () => void } | null>(null);
	let running = $state(true);
	let count = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const show = () => {
		toast = { id: ++count, tone: 'ok', text: 'Pasó a Sección dos', undoLabel: 'Deshacer', onundo: () => {} };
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
