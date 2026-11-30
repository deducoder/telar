<script lang="ts" module>
	export const piece = {
		title: 'Wallet button',
		board: '07b Code display variants',
		states: [
			'Spanish'
		],
		checks: {
			'Spanish': '.t-wallet > a[href="#wallet"] > img[alt]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import WalletButton from '../../../../components/WalletButton/WalletButton.svelte';
</script>

<State name="Spanish"><WalletButton href="#wallet" label="Agregar a Google Wallet" language="es" images={{ es: { light: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E", dark: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" } }} /></State>
