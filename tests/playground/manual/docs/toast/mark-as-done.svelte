<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Toast from '../../../../../components/Toast/Toast.svelte';

	let toast = $state<{ id: number; tone: 'success'; text: string } | null>(null);
	let count = 0;
	const show = () => (toast = { id: ++count, tone: 'success', text: 'Marcado como hecho' });
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:48px">
	<div style="align-self:stretch">
		<Card title="Elemento uno" detail="Vence hoy">
			<p>Falta una firma.</p>
		</Card>
	</div>
	<Button variant="tonal" onclick={show}>Marcar como hecho</Button>
</div>
<Toast {toast} ondismiss={() => (toast = null)} />
