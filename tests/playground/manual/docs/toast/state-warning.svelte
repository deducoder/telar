<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Toast from '../../../../../components/Toast/Toast.svelte';

	let toast = $state<{ id: number; tone: 'warning'; text: string } | null>(null);
	let count = 0;
	const show = () => (toast = { id: ++count, tone: 'warning', text: 'Guardado sin foto' });
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:48px">
	<Button variant="secondary" onclick={show}>Guardar sin foto</Button>
</div>
<Toast {toast} ondismiss={() => (toast = null)} />
