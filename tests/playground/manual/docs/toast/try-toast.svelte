<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Toast from '../../../../../components/Toast/Toast.svelte';

	let { tone = 'success', message = 'Guardado', ...props }: { tone?: 'success' | 'info' | 'warning' | 'danger'; message?: string; [prop: string]: any } = $props();
	let shown = $state<number>();
	let count = 0;
	const toast = $derived(shown ? { id: shown, tone, text: message } : null);
</script>

<!-- The toast leaves by itself in 4 s: the button brings it again -->
<div style="display:grid;justify-items:center;margin-top:48px">
	<Button variant="secondary" onclick={() => (shown = ++count)}>Mostrar el aviso</Button>
</div>
<Toast {...props} {toast} ondismiss={() => (shown = undefined)} />
