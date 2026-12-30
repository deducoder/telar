<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Toast from '../../../../../components/Toast/Toast.svelte';

	let toast = $state<{ id: number; tone: 'danger'; text: string } | null>(null);
	let count = 0;
	const show = () => (toast = { id: ++count, tone: 'danger', text: 'Sin conexión' });
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:48px">
	<Button variant="secondary" onclick={show}>Enviar</Button>
</div>
<Toast {toast} ondismiss={() => (toast = null)} />
