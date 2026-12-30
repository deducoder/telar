<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Toast from '../../../../../components/Toast/Toast.svelte';

	let toast = $state<{ id: number; tone: 'success'; text: string } | null>(null);
	let count = 0;
	const show = () => (toast = { id: ++count, tone: 'success', text: 'Pasó a Sección dos' });
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:48px">
	<div style="align-self:stretch">
		<List label="Sección uno">
			<ListItem label="Elemento uno" detail="Sábados, 10:00" />
			<ListItem label="Elemento dos" detail="Domingos, 9:00" />
		</List>
	</div>
	<Button variant="secondary" onclick={show}>Pasar a Sección dos</Button>
</div>
<Toast {toast} ondismiss={() => (toast = null)} />
