<script lang="ts" module>
	export const piece = {
		title: 'Action sheet',
		board: '05b Sheets',
		states: [
			'With actions'
		],
		checks: {
			'With actions': '.t-actsheet[role="dialog"] > button[data-initial] ~ hr + button.danger'
		},
		opens: {
			'With actions': 'button[aria-haspopup]'
		},
		// From 1024 px of window the actions open as a menu and not as a sheet
		wideChecks: {
			'With actions': '.t-menu[role="menu"] > button[role="menuitem"] ~ hr + button.danger'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import ActionSheet from '../../../../components/ActionSheet/ActionSheet.svelte';
</script>

<State name="With actions"><ActionSheet actions={[{ value: 'c', label: 'Compartir enlace' }, { value: 'q', label: 'Descargar código QR' }, { value: 'b', label: 'Borrar elemento', danger: true }]} title="Elemento" closeLabel="Cerrar" label="Acciones del elemento" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Más acciones{/snippet}</ActionSheet></State>
