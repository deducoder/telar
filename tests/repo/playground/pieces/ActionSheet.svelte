<script lang="ts" module>
	export const piece = {
		title: 'Action sheet',
		board: '05 Surfaces',
		states: [
			'With actions'
		],
		checks: {
			'With actions': '.t-actsheet[role="dialog"] > button[data-initial] ~ hr + button.danger'
		},
		opens: {
			'With actions': 'button[aria-haspopup]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import ActionSheet from '../../../../components/ActionSheet.svelte';
</script>

<State name="With actions"><ActionSheet actions={[{ value: 'c', label: 'Compartir enlace' }, { value: 'q', label: 'Descargar código QR' }, { value: 'b', label: 'Borrar tienda', danger: true }]} title="Tu tienda" closeLabel="Cerrar" label="Acciones de la tienda" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Más acciones{/snippet}</ActionSheet></State>
